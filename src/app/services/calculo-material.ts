import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import {
  CalculoGuardado, ItemMaterialCalculado, RecomendacionCircuito
} from '../models/modelos';
import { SimboloService } from './simbolo';
import { MaterialService } from './material';
import { PlanoService } from './plano';

@Injectable({
  providedIn: 'root'
})
export class CalculoMaterialService {
  constructor(
    private db: DatabaseService,
    private simboloService: SimboloService,
    private materialService: MaterialService,
    private planoService: PlanoService
  ) {}

  async generarCalculoDesdePlano(proyectoId: number): Promise<CalculoGuardado> {
    const simbolos = await this.simboloService.obtenerSimbolosPlano(proyectoId);
    const catalogoPrecios = await this.materialService.obtenerTodos();
    const config = await this.planoService.obtenerConfiguracion();
    const tensionV = config.tensionNominalV || 220;

    const buscarPrecio = (codigo: string, defecto: number) => {
      const encontrado = catalogoPrecios.find(m => m.codigo === codigo);
      return encontrado ? encontrado.precioUnitario : defecto;
    };

    // 1. Conteo real de accesorios agrupados por código
    const conteoMap = new Map<string, { nombre: string; categoria: string; cantidad: number }>();
    for (const s of simbolos) {
      const actual = conteoMap.get(s.codigo);
      if (actual) {
        actual.cantidad++;
      } else {
        conteoMap.set(s.codigo, { nombre: s.nombre, categoria: s.categoria, cantidad: 1 });
      }
    }

    const materiales: ItemMaterialCalculado[] = [];
    let cajasRectangulares = 0;
    let cajasOctogonales = 0;

    conteoMap.forEach((val, codigo) => {
      const precio = buscarPrecio(codigo, 25);
      materiales.push({
        codigo,
        nombre: val.nombre,
        categoria: val.categoria,
        unidad: 'Pieza',
        cantidad: val.cantidad,
        precioUnitario: precio,
        subtotal: Number((val.cantidad * precio).toFixed(2))
      });

      if (val.categoria === 'Interruptores' || val.categoria === 'Tomacorrientes') {
        cajasRectangulares += val.cantidad;
      }
      if (val.categoria === 'Iluminación') {
        cajasOctogonales += val.cantidad;
      }
    });

    // Cajas embutidas derivadas de los puntos del plano
    if (cajasRectangulares > 0) {
      const pRect = buscarPrecio('CAJ-REC', 3.5);
      materiales.push({
        codigo: 'CAJ-REC', nombre: 'Caja Rectangular PVC Embutir', categoria: 'Cajas y Canalización',
        unidad: 'Pieza', cantidad: cajasRectangulares, precioUnitario: pRect,
        subtotal: Number((cajasRectangulares * pRect).toFixed(2))
      });
    }
    if (cajasOctogonales > 0) {
      const pOct = buscarPrecio('CAJ-OCT', 4.0);
      materiales.push({
        codigo: 'CAJ-OCT', nombre: 'Caja Octogonal PVC Techo', categoria: 'Cajas y Canalización',
        unidad: 'Pieza', cantidad: cajasOctogonales, precioUnitario: pOct,
        subtotal: Number((cajasOctogonales * pOct).toFixed(2))
      });
    }

    // 2. CÁLCULO DE CARGA Y RECOMENDACIÓN DE TÉRMICOS (Iluminación, Tomacorrientes y Principal)
    const puntosIluminacion = simbolos.filter(s => s.categoria === 'Iluminación');
    const potenciaIlumW = puntosIluminacion.reduce((acc, s) => acc + (s.potenciaWatts || 15), 0);
    const corrienteIlumA = Number((potenciaIlumW / tensionV).toFixed(2));

    const puntosTomas = simbolos.filter(s => s.categoria === 'Tomacorrientes');
    const potenciaTomasW = puntosTomas.reduce((acc, s) => acc + (s.potenciaWatts || 300), 0);
    const corrienteTomasA = Number((potenciaTomasW / tensionV).toFixed(2));

    const otrosEquipos = simbolos.filter(s => s.categoria === 'Otros elementos' && (s.potenciaWatts || 0) > 0);
    const potenciaOtrosW = otrosEquipos.reduce((acc, s) => acc + (s.potenciaWatts || 0), 0);

    const potenciaTotalW = potenciaIlumW + potenciaTomasW + potenciaOtrosW;
    const corrienteTotalA = Number((potenciaTotalW / tensionV).toFixed(2));

    const recomendacionesCarga: RecomendacionCircuito[] = [];

    // a) Térmico recomendado para Iluminación
    if (puntosIluminacion.length > 0) {
      const calibreIlum = corrienteIlumA <= 8 ? '1x10A' : (corrienteIlumA <= 13 ? '1x16A' : '1x20A');
      const nombreTermIlum = `Interruptor Termomagnético ${calibreIlum} Curva C (Circuito Iluminación)`;
      recomendacionesCarga.push({
        circuito: 'Circuito de Iluminación',
        cantidadPuntos: puntosIluminacion.length,
        potenciaTotalW: potenciaIlumW,
        corrienteEstimadaA: corrienteIlumA,
        termicoRecomendado: `Térmico ${calibreIlum} Curva C`,
        codigoMaterial: 'TER-ILU',
        observacion: `Para ${puntosIluminacion.length} luminarias (${potenciaIlumW} W). Usar conductor 1.5 mm².`
      });

      const precioTer = buscarPrecio('PRO-TER', 45);
      materiales.push({
        codigo: 'TER-ILU',
        nombre: nombreTermIlum,
        categoria: 'Protección eléctrica',
        unidad: 'Pieza',
        cantidad: 1,
        precioUnitario: precioTer,
        subtotal: precioTer,
        esRecomendadoCarga: true
      });
    }

    // b) Térmico recomendado para Tomacorrientes
    if (puntosTomas.length > 0) {
      const calibreTomas = corrienteTomasA <= 13 ? '1x16A' : (corrienteTomasA <= 17 ? '1x20A' : '1x25A');
      const nombreTermTomas = `Interruptor Termomagnético ${calibreTomas} Curva C (Circuito Tomacorrientes)`;
      recomendacionesCarga.push({
        circuito: 'Circuito de Tomacorrientes',
        cantidadPuntos: puntosTomas.length,
        potenciaTotalW: potenciaTomasW,
        corrienteEstimadaA: corrienteTomasA,
        termicoRecomendado: `Térmico ${calibreTomas} Curva C`,
        codigoMaterial: 'TER-TOM',
        observacion: `Para ${puntosTomas.length} tomacorrientes (${potenciaTomasW} W). Usar conductor 2.5 mm² + Tierra.`
      });

      const precioTer = buscarPrecio('PRO-TER', 48);
      materiales.push({
        codigo: 'TER-TOM',
        nombre: nombreTermTomas,
        categoria: 'Protección eléctrica',
        unidad: 'Pieza',
        cantidad: 1,
        precioUnitario: precioTer,
        subtotal: precioTer,
        esRecomendadoCarga: true
      });
    }

    // c) Térmico recomendado para Equipos Especiales (si existen)
    if (otrosEquipos.length > 0) {
      const corrienteOtrosA = Number((potenciaOtrosW / tensionV).toFixed(2));
      const calibreEsp = corrienteOtrosA <= 16 ? '1x20A' : (corrienteOtrosA <= 22 ? '1x25A' : '1x32A');
      recomendacionesCarga.push({
        circuito: 'Circuito Fuerza / Equipos Especiales',
        cantidadPuntos: otrosEquipos.length,
        potenciaTotalW: potenciaOtrosW,
        corrienteEstimadaA: corrienteOtrosA,
        termicoRecomendado: `Térmico ${calibreEsp} Curva C`,
        codigoMaterial: 'TER-ESP',
        observacion: `Para ${otrosEquipos.length} equipos dedicados (${potenciaOtrosW} W). Usar conductor 4.0 mm².`
      });

      const precioTer = buscarPrecio('PRO-TER', 52);
      materiales.push({
        codigo: 'TER-ESP',
        nombre: `Interruptor Termomagnético ${calibreEsp} Curva C (Circuito Fuerza/Especial)`,
        categoria: 'Protección eléctrica',
        unidad: 'Pieza',
        cantidad: 1,
        precioUnitario: precioTer,
        subtotal: precioTer,
        esRecomendadoCarga: true
      });
    }

    // d) Térmico General Principal + Diferencial (si hay carga en el plano)
    if (simbolos.length > 0) {
      // Factor de simultaneidad domiciliario 0.8
      const corrienteDemandaA = Number((corrienteTotalA * 0.8).toFixed(2));
      let calibrePrincipal = '2x25A';
      if (corrienteDemandaA > 20 && corrienteDemandaA <= 28) calibrePrincipal = '2x32A';
      else if (corrienteDemandaA > 28 && corrienteDemandaA <= 36) calibrePrincipal = '2x40A';
      else if (corrienteDemandaA > 36) calibrePrincipal = '2x50A';

      recomendacionesCarga.push({
        circuito: 'Protección Principal (Tablero General)',
        cantidadPuntos: simbolos.length,
        potenciaTotalW: potenciaTotalW,
        corrienteEstimadaA: corrienteDemandaA,
        termicoRecomendado: `Térmico General ${calibrePrincipal} + Diferencial 2x40A 30mA`,
        codigoMaterial: 'TER-PRI',
        observacion: `Carga total instalada: ${potenciaTotalW} W (Demanda simultánea: ${corrienteDemandaA} A a ${tensionV}V).`
      });

      const pGen = buscarPrecio('PRO-TER', 65);
      materiales.push({
        codigo: 'TER-PRI',
        nombre: `Interruptor Termomagnético General Principal ${calibrePrincipal}`,
        categoria: 'Protección eléctrica',
        unidad: 'Pieza',
        cantidad: 1,
        precioUnitario: pGen,
        subtotal: pGen,
        esRecomendadoCarga: true
      });

      const pDif = buscarPrecio('PRO-DIF', 210);
      materiales.push({
        codigo: 'PRO-DIF',
        nombre: 'Disyuntor Diferencial General 2x40A 30mA',
        categoria: 'Protección eléctrica',
        unidad: 'Pieza',
        cantidad: 1,
        precioUnitario: pDif,
        subtotal: pDif,
        esRecomendadoCarga: true
      });
    }

    const sumaMateriales = materiales.reduce((acc, m) => acc + m.subtotal, 0);

    return {
      proyectoId,
      fecha: new Date().toISOString(),
      totalSimbolos: simbolos.length,
      totalAccesorios: materiales.reduce((acc, m) => acc + m.cantidad, 0),
      potenciaTotalW,
      corrienteTotalA,
      recomendacionesCarga,
      materiales,
      manoDeObra: 0,
      totalGeneral: Number(sumaMateriales.toFixed(2))
    };
  }

  async guardarCalculo(calculo: CalculoGuardado): Promise<number> {
    const id = await this.db.calculos.add(calculo);
    await this.db.proyectos.update(calculo.proyectoId, {
      estado: 'Calculado',
      totalEstimado: calculo.totalGeneral,
      cantidadAccesorios: calculo.totalSimbolos
    });
    return id;
  }

  async obtenerCalculosPorProyecto(proyectoId: number): Promise<CalculoGuardado[]> {
    return await this.db.calculos.where('proyectoId').equals(proyectoId).reverse().toArray();
  }

  async obtenerTodosLosCalculos(): Promise<CalculoGuardado[]> {
    return await this.db.calculos.orderBy('id').reverse().toArray();
  }
}