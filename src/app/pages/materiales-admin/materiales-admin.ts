import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { MaterialService } from '../../services/material';
import { MaterialCatalogo } from '../../models/modelos';

@Component({
  selector: 'app-materiales-admin',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './materiales-admin.html',
  styleUrl: './materiales-admin.css'
})
export class MaterialesAdmin implements OnInit {
  materiales: MaterialCatalogo[] = [];
  filtrados: MaterialCatalogo[] = [];
  busqueda = '';

  formMaterial: MaterialCatalogo = this.nuevoVacio();

  constructor(private materialService: MaterialService) {}

  async ngOnInit() {
    await this.cargar();
  }

  nuevoVacio(): MaterialCatalogo {
    return {
      codigo: '',
      nombre: '',
      categoria: 'Conductores',
      unidad: 'Pieza',
      precioUnitario: 0,
      proveedor: ''
    };
  }

  async cargar() {
    this.materiales = await this.materialService.obtenerTodos();
    this.filtrar();
  }

  filtrar() {
    const q = this.busqueda.toLowerCase().trim();
    this.filtrados = this.materiales.filter(m =>
      !q || m.nombre.toLowerCase().includes(q) || m.codigo.toLowerCase().includes(q) || m.categoria.toLowerCase().includes(q)
    );
  }

  editar(mat: MaterialCatalogo) {
    this.formMaterial = { ...mat };
  }

  async guardar() {
    if (!this.formMaterial.codigo.trim() || !this.formMaterial.nombre.trim()) return;
    await this.materialService.guardar(this.formMaterial);
    this.formMaterial = this.nuevoVacio();
    await this.cargar();
  }

  async eliminar(mat: MaterialCatalogo) {
    if (confirm(`¿Eliminar "${mat.nombre}" del catálogo de precios?`)) {
      await this.materialService.eliminar(mat.id!);
      await this.cargar();
    }
  }
}