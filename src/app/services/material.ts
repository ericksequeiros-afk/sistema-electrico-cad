import { Injectable } from '@angular/core';
import { DatabaseService } from './database';
import { MaterialCatalogo } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  constructor(private db: DatabaseService) {}

  async obtenerTodos(): Promise<MaterialCatalogo[]> {
    return await this.db.materiales.toArray();
  }

  async guardar(material: MaterialCatalogo): Promise<number> {
    if (material.id) {
      await this.db.materiales.put(material);
      return material.id;
    }
    return await this.db.materiales.add(material);
  }

  async eliminar(id: number): Promise<void> {
    await this.db.materiales.delete(id);
  }
}