import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import {
  Proyecto, Ambiente, ElementoArquitectonico,
  SimboloPlano, RecorridoCable, MaterialCatalogo,
  CalculoGuardado, ConfiguracionElectrica
} from '../models/modelos';

export interface ConfigRecord {
  id: number;
  data: ConfiguracionElectrica;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService extends Dexie {
  proyectos!: Table<Proyecto, number>;
  ambientes!: Table<Ambiente, number>;
  elementosArq!: Table<ElementoArquitectonico, number>;
  simbolosPlano!: Table<SimboloPlano, number>;
  cables!: Table<RecorridoCable, number>;
  materiales!: Table<MaterialCatalogo, number>;
  calculos!: Table<CalculoGuardado, number>;
  configuracion!: Table<ConfigRecord, number>;

  constructor() {
    super('SistemaElectricoCAD_DB');

    this.version(1).stores({
      proyectos: '++id, codigo, nombre, estado, fechaCreacion',
      ambientes: '++id, proyectoId, tipo',
      elementosArq: '++id, proyectoId, tipo',
      simbolosPlano: '++id, proyectoId, codigo, categoria, circuito',
      cables: '++id, proyectoId, tipoConductor, circuito',
      materiales: '++id, codigo, nombre, categoria',
      calculos: '++id, proyectoId, fecha',
      configuracion: 'id'
    });

    this.on('populate', () => this.cargarDatosIniciales());
  }

  private async cargarDatosIniciales() {
    // 1. Configuración eléctrica por defecto
    await this.configuracion.add({
      id: 1,
      data: {
        escalaPixelesPorMetro: 40,
        margenDesperdicioPorcentaje: 15,
        tensionNominalV: 220,
        alturaTechoDefectoM: 2.70,
        alturaInterruptorM: 1.20,
        alturaTomacorrienteM: 0.40,
        alturaTableroM: 1.60,
        coloresConductores: {
          Fase: '#dc2626',      // Rojo
          Neutro: '#2563eb',    // Azul
          Tierra: '#16a34a',    // Verde
          Retorno: '#eab308',   // Amarillo
          Adicional: '#9333ea'  // Violeta
        },
        normativaReferencia: 'NB 777 / IEC 60364 (Instalaciones Eléctricas en Baja Tensión)'
      }
    });

    // 2. Catálogo inicial de materiales y precios referenciales (Bs.)
    await this.materiales.bulkAdd([
      { codigo: 'ILU-FOC', nombre: 'Foco LED 12W + Portalámpara', categoria: 'Iluminación', unidad: 'Pieza', precioUnitario: 22, proveedor: 'ElectroLuz' },
      { codigo: 'ILU-LUM', nombre: 'Luminaria de Techo Panel LED 18W', categoria: 'Iluminación', unidad: 'Pieza', precioUnitario: 65, proveedor: 'ElectroLuz' },
      { codigo: 'INT-SIM', nombre: 'Interruptor Simple Embutido', categoria: 'Interruptores', unidad: 'Pieza', precioUnitario: 18, proveedor: 'Bticino / Schneider' },
      { codigo: 'INT-DOB', nombre: 'Interruptor Doble Embutido', categoria: 'Interruptores', unidad: 'Pieza', precioUnitario: 26, proveedor: 'Bticino / Schneider' },
      { codigo: 'INT-CON', nombre: 'Interruptor Conmutador', categoria: 'Interruptores', unidad: 'Pieza', precioUnitario: 28, proveedor: 'Bticino / Schneider' },
      { codigo: 'TOM-SIM', nombre: 'Tomacorriente Simple 10A/16A', categoria: 'Tomacorrientes', unidad: 'Pieza', precioUnitario: 20, proveedor: 'Bticino / Schneider' },
      { codigo: 'TOM-DOB', nombre: 'Tomacorriente Doble con Tierra', categoria: 'Tomacorrientes', unidad: 'Pieza', precioUnitario: 34, proveedor: 'Bticino / Schneider' },
      { codigo: 'CAJ-REC', nombre: 'Caja Rectangular PVC Embutir', categoria: 'Cajas y Canalización', unidad: 'Pieza', precioUnitario: 3.5, proveedor: 'TuboPlast' },
      { codigo: 'CAJ-OCT', nombre: 'Caja Octogonal PVC Techo', categoria: 'Cajas y Canalización', unidad: 'Pieza', precioUnitario: 4.0, proveedor: 'TuboPlast' },
      { codigo: 'CAJ-DER', nombre: 'Caja de Derivación / Paso 15x15cm', categoria: 'Cajas y Canalización', unidad: 'Pieza', precioUnitario: 18, proveedor: 'TuboPlast' },
      { codigo: 'TAB-PRI', nombre: 'Tablero Eléctrico Embutir 12 Polos', categoria: 'Tableros y Protección', unidad: 'Pieza', precioUnitario: 145, proveedor: 'Schneider Electric' },
      { codigo: 'PRO-TER', nombre: 'Interruptor Termomagnético Curva C', categoria: 'Tableros y Protección', unidad: 'Pieza', precioUnitario: 58, proveedor: 'Schneider Electric' },
      { codigo: 'PRO-DIF', nombre: 'Disyuntor Diferencial 2x40A 30mA', categoria: 'Tableros y Protección', unidad: 'Pieza', precioUnitario: 210, proveedor: 'Schneider Electric' },
      { codigo: 'PRO-PAT', nombre: 'Kit Puesta a Tierra (Jabalina Cobre + Conector)', categoria: 'Tableros y Protección', unidad: 'Kit', precioUnitario: 185, proveedor: 'ElectroAndes' },
      { codigo: 'TUB-CON', nombre: 'Tubo Conduit PVC Corrugado 3/4" (Barra 3m)', categoria: 'Cajas y Canalización', unidad: 'Barra 3m', precioUnitario: 9.5, proveedor: 'TuboPlast' },
      { codigo: 'ACC-CUR', nombre: 'Curva Conduit PVC 3/4"', categoria: 'Cajas y Canalización', unidad: 'Pieza', precioUnitario: 2.0, proveedor: 'TuboPlast' },
      { codigo: 'ACC-UNI', nombre: 'Unión / Copla Conduit PVC 3/4"', categoria: 'Cajas y Canalización', unidad: 'Pieza', precioUnitario: 1.5, proveedor: 'TuboPlast' },
      { codigo: 'ACC-CIN', nombre: 'Cinta Aislante PVC 20m', categoria: 'Consumibles', unidad: 'Rollo', precioUnitario: 12, proveedor: '3M' }
    ]);

    // 3. Proyecto inicial de muestra para pruebas inmediatas
    const projId = await this.proyectos.add({
      codigo: 'PRJ-2026-001',
      nombre: 'Vivienda Unifamiliar Familia Mamani',
      propietario: 'Carlos Mamani Quispe',
      direccion: 'Av. 6 de Agosto #452, Oruro',
      fechaCreacion: new Date().toISOString(),
      descripcion: 'Instalación eléctrica domiciliaria completa: iluminación LED, tomacorrientes con puesta a tierra y tablero general.',
      cantidadAmbientes: 3,
      superficieAproximada: 54,
      estado: 'En diseño',
      totalEstimado: 0,
      cantidadAccesorios: 6
    });

    await this.ambientes.bulkAdd([
      { proyectoId: projId, nombre: 'Sala - Comedor', tipo: 'Sala', largo: 6, ancho: 4, altura: 2.7, superficie: 24, x: 80, y: 80, color: '#e0f2fe' },
      { proyectoId: projId, nombre: 'Dormitorio Principal', tipo: 'Dormitorio', largo: 4, ancho: 3.5, altura: 2.7, superficie: 14, x: 320, y: 80, color: '#fef9c3' },
      { proyectoId: projId, nombre: 'Cocina', tipo: 'Cocina', largo: 4, ancho: 4, altura: 2.7, superficie: 16, x: 80, y: 240, color: '#dcfce7' }
    ]);

    await this.simbolosPlano.bulkAdd([
      { proyectoId: projId, codigo: 'TAB-PRI', nombre: 'Tablero eléctrico principal', categoria: 'Cajas y distribución', x: 100, y: 110, rotacion: 0, circuito: 'C1 - General', potenciaWatts: 0, alturaInstalacionM: 1.6 },
      { proyectoId: projId, codigo: 'ILU-FOC', nombre: 'Foco o punto de luz', categoria: 'Iluminación', x: 200, y: 160, rotacion: 0, circuito: 'C1 - Iluminación', potenciaWatts: 12, alturaInstalacionM: 2.7 },
      { proyectoId: projId, codigo: 'INT-SIM', nombre: 'Interruptor simple', categoria: 'Interruptores', x: 95, y: 180, rotacion: 0, circuito: 'C1 - Iluminación', potenciaWatts: 0, alturaInstalacionM: 1.2 },
      { proyectoId: projId, codigo: 'TOM-DOB', nombre: 'Tomacorriente doble', categoria: 'Tomacorrientes', x: 280, y: 210, rotacion: 0, circuito: 'C2 - Tomas', potenciaWatts: 300, alturaInstalacionM: 0.4 },
      { proyectoId: projId, codigo: 'ILU-FOC', nombre: 'Foco o punto de luz', categoria: 'Iluminación', x: 390, y: 150, rotacion: 0, circuito: 'C1 - Iluminación', potenciaWatts: 12, alturaInstalacionM: 2.7 },
      { proyectoId: projId, codigo: 'TOM-TIE', nombre: 'Tomacorriente con puesta a tierra', categoria: 'Tomacorrientes', x: 180, y: 360, rotacion: 0, circuito: 'C3 - Cocina', potenciaWatts: 1200, alturaInstalacionM: 1.1 }
    ]);

    await this.cables.bulkAdd([
      {
        proyectoId: projId,
        puntos: [{ x: 100, y: 110 }, { x: 200, y: 110 }, { x: 200, y: 160 }],
        tipoConductor: 'Fase (L)', colorHex: '#dc2626', circuito: 'C1 - Iluminación'
      },
      {
        proyectoId: projId,
        puntos: [{ x: 100, y: 110 }, { x: 100, y: 210 }, { x: 280, y: 210 }],
        tipoConductor: 'Neutro (N)', colorHex: '#2563eb', circuito: 'C2 - Tomacorrientes'
      }
    ]);
  }
}