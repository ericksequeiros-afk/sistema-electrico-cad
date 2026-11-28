import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import { Ambiente, ElementoArquitectonico, ConfiguracionElectrica } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class PlanoService {
  constructor(private db: DatabaseService) {}

  // Ambientes
  async obtenerAmbientes(proyectoId: number): Promise<Ambiente[]> {
    return await this.db.ambientes.where('proyectoId').equals(proyectoId).toArray();
  }

  async guardarAmbiente(ambiente: Ambiente): Promise<number> {
    ambiente.superficie = Number((ambiente.largo * ambiente.ancho).toFixed(2));
    if (ambiente.id) {
      await this.db.ambientes.put(ambiente);
      await this.recalcularTotalesProyecto(ambiente.proyectoId);
      return ambiente.id;
    } else {
      const id = await this.db.ambientes.add(ambiente);
      await this.recalcularTotalesProyecto(ambiente.proyectoId);
      return id;
    }
  }

  async eliminarAmbiente(id: number, proyectoId: number): Promise<void> {
    await this.db.ambientes.delete(id);
    await this.recalcularTotalesProyecto(proyectoId);
  }

  // Elementos arquitectónicos (Paredes, puertas, ventanas)
  async obtenerElementosArq(proyectoId: number): Promise<ElementoArquitectonico[]> {
    return await this.db.elementosArq.where('proyectoId').equals(proyectoId).toArray();
  }

  async guardarElementoArq(el: ElementoArquitectonico): Promise<number> {
    if (el.id) {
      await this.db.elementosArq.put(el);
      return el.id;
    }
    return await this.db.elementosArq.add(el);
  }

  async eliminarElementoArq(id: number): Promise<void> {
    await this.db.elementosArq.delete(id);
  }

  async limpiarPlanoCompleto(proyectoId: number): Promise<void> {
    await this.db.transaction('rw', [
      this.db.ambientes, this.db.elementosArq, this.db.simbolosPlano, this.db.cables
    ], async () => {
      await this.db.ambientes.where('proyectoId').equals(proyectoId).delete();
      await this.db.elementosArq.where('proyectoId').equals(proyectoId).delete();
      await this.db.simbolosPlano.where('proyectoId').equals(proyectoId).delete();
      await this.db.cables.where('proyectoId').equals(proyectoId).delete();
    });
    await this.recalcularTotalesProyecto(proyectoId);
  }

  async recalcularTotalesProyecto(proyectoId: number): Promise<void> {
    const ambientes = await this.obtenerAmbientes(proyectoId);
    const simbolos = await this.db.simbolosPlano.where('proyectoId').equals(proyectoId).count();
    const supTotal = ambientes.reduce((acc, a) => acc + a.superficie, 0);
    await this.db.proyectos.update(proyectoId, {
      cantidadAmbientes: ambientes.length,
      superficieAproximada: Number(supTotal.toFixed(2)),
      cantidadAccesorios: simbolos
    });
  }

  // Configuración eléctrica global
  async obtenerConfiguracion(): Promise<ConfiguracionElectrica> {
    const rec = await this.db.configuracion.get(1);
    return rec!.data;
  }

  async guardarConfiguracion(data: ConfiguracionElectrica): Promise<void> {
    await this.db.configuracion.put({ id: 1, data });
  }
}