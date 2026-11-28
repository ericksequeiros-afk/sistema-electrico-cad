import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import { RecorridoCable } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class CableadoService {
  constructor(private db: DatabaseService) {}

  async obtenerCables(proyectoId: number): Promise<RecorridoCable[]> {
    return await this.db.cables.where('proyectoId').equals(proyectoId).toArray();
  }

  async guardarCable(cable: RecorridoCable): Promise<number> {
    if (cable.id) {
      await this.db.cables.put(cable);
      return cable.id;
    }
    return await this.db.cables.add(cable);
  }

  async eliminarCable(id: number): Promise<void> {
    await this.db.cables.delete(id);
  }
}