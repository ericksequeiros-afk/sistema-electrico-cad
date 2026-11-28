import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import { Proyecto, EstadoProyecto } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class ProyectoService {
  constructor(private db: DatabaseService) {}

  async obtenerTodos(): Promise<Proyecto[]> {
    return await this.db.proyectos.orderBy('id').reverse().toArray();
  }

  async obtenerPorId(id: number): Promise<Proyecto | undefined> {
    return await this.db.proyectos.get(id);
  }

  async crear(proyecto: Omit<Proyecto, 'id'>): Promise<number> {
    return await this.db.proyectos.add(proyecto);
  }

  async actualizar(id: number, cambios: Partial<Proyecto>): Promise<number> {
    return await this.db.proyectos.update(id, cambios);
  }

  async cambiarEstado(id: number, estado: EstadoProyecto): Promise<number> {
    return await this.db.proyectos.update(id, { estado });
  }

  async eliminar(id: number): Promise<void> {
    await this.db.transaction('rw', [
      this.db.proyectos, this.db.ambientes, this.db.elementosArq,
      this.db.simbolosPlano, this.db.cables, this.db.calculos
    ], async () => {
      await this.db.proyectos.delete(id);
      await this.db.ambientes.where('proyectoId').equals(id).delete();
      await this.db.elementosArq.where('proyectoId').equals(id).delete();
      await this.db.simbolosPlano.where('proyectoId').equals(id).delete();
      await this.db.cables.where('proyectoId').equals(id).delete();
      await this.db.calculos.where('proyectoId').equals(id).delete();
    });
  }

  async generarSiguienteCodigo(): Promise<string> {
    const count = await this.db.proyectos.count();
    const anio = new Date().getFullYear();
    return `PRJ-${anio}-${String(count + 1).padStart(3, '0')}`;
  }
}