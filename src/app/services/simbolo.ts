import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import { SimboloCatalogo, SimboloPlano } from '../models/modelos';
import { PlanoService } from './plano';

@Injectable({
  providedIn: 'root'
})
export class SimboloService {
  readonly catalogo: SimboloCatalogo[] = [
    // 5.1 Iluminación
    { codigo: 'ILU-FOC', nombre: 'Foco o punto de luz', categoria: 'Iluminación', descripcion: 'Punto de luz incandescente o LED estándar en techo.', iconoSvg: 'foco', potenciaWatts: 15, alturaInstalacionM: 2.7 },
    { codigo: 'ILU-LUM', nombre: 'Luminaria de techo', categoria: 'Iluminación', descripcion: 'Plafón o panel luminoso adosado/empotrado.', iconoSvg: 'luminaria', potenciaWatts: 24, alturaInstalacionM: 2.7 },
    { codigo: 'ILU-PAR', nombre: 'Lámpara de pared', categoria: 'Iluminación', descripcion: 'Aplique mural interior o pasillo.', iconoSvg: 'aplique', potenciaWatts: 12, alturaInstalacionM: 2.1 },
    { codigo: 'ILU-LED', nombre: 'Lámpara LED', categoria: 'Iluminación', descripcion: 'Luminaria LED de alta eficiencia.', iconoSvg: 'led', potenciaWatts: 18, alturaInstalacionM: 2.7 },
    { codigo: 'ILU-EXT', nombre: 'Luminaria exterior', categoria: 'Iluminación', descripcion: 'Reflector o farol estanco IP65 para patio/fachada.', iconoSvg: 'exterior', potenciaWatts: 30, alturaInstalacionM: 2.5 },

    // 5.2 Interruptores
    { codigo: 'INT-SIM', nombre: 'Interruptor simple', categoria: 'Interruptores', descripcion: 'Mando unipolar de 1 efecto.', iconoSvg: 'int-simple', potenciaWatts: 0, alturaInstalacionM: 1.2 },
    { codigo: 'INT-DOB', nombre: 'Interruptor doble', categoria: 'Interruptores', descripcion: 'Mando unipolar de 2 efectos independientes.', iconoSvg: 'int-doble', potenciaWatts: 0, alturaInstalacionM: 1.2 },
    { codigo: 'INT-TRI', nombre: 'Interruptor triple', categoria: 'Interruptores', descripcion: 'Mando unipolar de 3 efectos.', iconoSvg: 'int-triple', potenciaWatts: 0, alturaInstalacionM: 1.2 },
    { codigo: 'INT-CON', nombre: 'Conmutador', categoria: 'Interruptores', descripcion: 'Interruptor de 3 vías para encendido desde dos puntos.', iconoSvg: 'conmutador', potenciaWatts: 0, alturaInstalacionM: 1.2 },
    { codigo: 'INT-ESC', nombre: 'Interruptor de escalera', categoria: 'Interruptores', descripcion: 'Mando conmutado específico para gradas/pasillos.', iconoSvg: 'escalera', potenciaWatts: 0, alturaInstalacionM: 1.2 },
    { codigo: 'INT-MIX', nombre: 'Interruptor mixto', categoria: 'Interruptores', descripcion: 'Placa combinada: interruptor simple + tomacorriente.', iconoSvg: 'mixto', potenciaWatts: 200, alturaInstalacionM: 1.2 },

    // 5.3 Tomacorrientes
    { codigo: 'TOM-SIM', nombre: 'Tomacorriente simple', categoria: 'Tomacorrientes', descripcion: 'Toma monofásica 10A/16A.', iconoSvg: 'toma-simple', potenciaWatts: 250, alturaInstalacionM: 0.4 },
    { codigo: 'TOM-DOB', nombre: 'Tomacorriente doble', categoria: 'Tomacorrientes', descripcion: 'Doble módulo tomacorriente 10A/16A.', iconoSvg: 'toma-doble', potenciaWatts: 400, alturaInstalacionM: 0.4 },
    { codigo: 'TOM-TIE', nombre: 'Tomacorriente con puesta a tierra', categoria: 'Tomacorrientes', descripcion: 'Toma 2P+T con conexión obligatoria a tierra.', iconoSvg: 'toma-tierra', potenciaWatts: 500, alturaInstalacionM: 0.4 },
    { codigo: 'TOM-ESP', nombre: 'Tomacorriente especial', categoria: 'Tomacorrientes', descripcion: 'Toma dedicada de 20A para electrodomésticos de alto consumo.', iconoSvg: 'toma-especial', potenciaWatts: 1500, alturaInstalacionM: 1.1 },
    { codigo: 'TOM-EQU', nombre: 'Punto de conexión para equipos', categoria: 'Tomacorrientes', descripcion: 'Salida directa para aire acondicionado, bomba o cocina.', iconoSvg: 'punto-equipo', potenciaWatts: 2000, alturaInstalacionM: 1.8 },

    // 5.4 Cajas y distribución
    { codigo: 'CAJ-DIS', nombre: 'Caja de distribución', categoria: 'Cajas y distribución', descripcion: 'Caja centralizadora de ramales.', iconoSvg: 'caja-dist', potenciaWatts: 0, alturaInstalacionM: 2.2 },
    { codigo: 'CAJ-DER', nombre: 'Caja de derivación', categoria: 'Cajas y distribución', descripcion: 'Caja para empalmes y bifurcación de circuitos.', iconoSvg: 'caja-deriv', potenciaWatts: 0, alturaInstalacionM: 2.4 },
    { codigo: 'CAJ-PAS', nombre: 'Caja de paso', categoria: 'Cajas y distribución', descripcion: 'Caja auxiliar en tramos largos o cambios de dirección.', iconoSvg: 'caja-paso', potenciaWatts: 0, alturaInstalacionM: 2.2 },
    { codigo: 'CAJ-TER', nombre: 'Caja de térmicos', categoria: 'Cajas y distribución', descripcion: 'Gabinete modular para interruptores termomagnéticos.', iconoSvg: 'caja-term', potenciaWatts: 0, alturaInstalacionM: 1.6 },
    { codigo: 'TAB-PRI', nombre: 'Tablero eléctrico principal', categoria: 'Cajas y distribución', descripcion: 'Tablero general de distribución de la vivienda (TGD).', iconoSvg: 'tablero-pri', potenciaWatts: 0, alturaInstalacionM: 1.6 },
    { codigo: 'TAB-SEC', nombre: 'Tablero eléctrico secundario', categoria: 'Cajas y distribución', descripcion: 'Subtablero para segunda planta o área independiente.', iconoSvg: 'tablero-sec', potenciaWatts: 0, alturaInstalacionM: 1.6 },

    // 5.5 Protección eléctrica
    { codigo: 'PRO-TER', nombre: 'Interruptor termomagnético', categoria: 'Protección eléctrica', descripcion: 'Protección contra sobrecargas y cortocircuitos.', iconoSvg: 'termomagnetico', potenciaWatts: 0, alturaInstalacionM: 1.6 },
    { codigo: 'PRO-DIF', nombre: 'Disyuntor diferencial', categoria: 'Protección eléctrica', descripcion: 'Protección contra fugas a tierra y contactos indirectos (30mA).', iconoSvg: 'diferencial', potenciaWatts: 0, alturaInstalacionM: 1.6 },
    { codigo: 'PRO-SOB', nombre: 'Protección contra sobretensiones', categoria: 'Protección eléctrica', descripcion: 'Descargador DPS contra picos de tensión.', iconoSvg: 'sobretension', potenciaWatts: 0, alturaInstalacionM: 1.6 },
    { codigo: 'PRO-PAT', nombre: 'Puesta a tierra', categoria: 'Protección eléctrica', descripcion: 'Electrodo / jabalina de descarga a tierra física.', iconoSvg: 'tierra', potenciaWatts: 0, alturaInstalacionM: 0.0 },

    // 5.6 Otros elementos
    { codigo: 'OTR-TIM', nombre: 'Timbre', categoria: 'Otros elementos', descripcion: 'Zumbador o campana acústica de entrada.', iconoSvg: 'timbre', potenciaWatts: 10, alturaInstalacionM: 2.2 },
    { codigo: 'OTR-EXT', nombre: 'Extractor', categoria: 'Otros elementos', descripcion: 'Extractor de aire para baño o cocina.', iconoSvg: 'extractor', potenciaWatts: 45, alturaInstalacionM: 2.4 },
    { codigo: 'OTR-VEN', nombre: 'Ventilador', categoria: 'Otros elementos', descripcion: 'Ventilador de techo con caja reforzada.', iconoSvg: 'ventilador', potenciaWatts: 75, alturaInstalacionM: 2.7 },
    { codigo: 'OTR-CAL', nombre: 'Calefón', categoria: 'Otros elementos', descripcion: 'Punto eléctrico para calentador de agua.', iconoSvg: 'calefon', potenciaWatts: 2500, alturaInstalacionM: 1.5 },
    { codigo: 'OTR-DUC', nombre: 'Punto de conexión para ducha eléctrica', categoria: 'Otros elementos', descripcion: 'Circuito exclusivo de alta potencia para ducha.', iconoSvg: 'ducha', potenciaWatts: 4500, alturaInstalacionM: 2.1 }
  ];

  constructor(private db: DatabaseService, private planoService: PlanoService) {}

  obtenerCatalogo(): SimboloCatalogo[] {
    return this.catalogo;
  }

  async obtenerSimbolosPlano(proyectoId: number): Promise<SimboloPlano[]> {
    return await this.db.simbolosPlano.where('proyectoId').equals(proyectoId).toArray();
  }

  async agregarSimboloAlPlano(simbolo: SimboloPlano): Promise<number> {
    const id = await this.db.simbolosPlano.add(simbolo);
    await this.planoService.recalcularTotalesProyecto(simbolo.proyectoId);
    return id;
  }

  async actualizarSimboloPlano(simbolo: SimboloPlano): Promise<void> {
    if (simbolo.id) {
      await this.db.simbolosPlano.put(simbolo);
    }
  }

  async eliminarSimboloPlano(id: number, proyectoId: number): Promise<void> {
    await this.db.simbolosPlano.delete(id);
    await this.planoService.recalcularTotalesProyecto(proyectoId);
  }
}