import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SimboloService } from '../../services/simbolo';
import { ProyectoService } from '../../services/proyecto';
import { SimboloCatalogo, CategoriaSimbolo, Proyecto } from '../../models/modelos';

@Component({
  selector: 'app-biblioteca-simbolos',
  imports: [FormsModule, RouterLink],
  templateUrl: './biblioteca-simbolos.html',
  styleUrl: './biblioteca-simbolos.css'
})
export class BibliotecaSimbolos implements OnInit {
  catalogo: SimboloCatalogo[] = [];
  filtrados: SimboloCatalogo[] = [];
  proyectos: Proyecto[] = [];

  categorias: (CategoriaSimbolo | 'TODAS')[] = [
    'TODAS', 'Iluminación', 'Interruptores', 'Tomacorrientes',
    'Cajas y distribución', 'Protección eléctrica', 'Otros elementos'
  ];

  categoriaSeleccionada: CategoriaSimbolo | 'TODAS' = 'TODAS';
  busqueda = '';
  simboloSeleccionado?: SimboloCatalogo;

  constructor(
    private simboloService: SimboloService,
    private proyectoService: ProyectoService
  ) {}

  async ngOnInit() {
    this.catalogo = this.simboloService.obtenerCatalogo();
    this.proyectos = await this.proyectoService.obtenerTodos();
    this.filtrar();
  }

  filtrar() {
    const q = this.busqueda.toLowerCase().trim();
    this.filtrados = this.catalogo.filter(s => {
      const okCat = this.categoriaSeleccionada === 'TODAS' || s.categoria === this.categoriaSeleccionada;
      const okTxt = !q || s.nombre.toLowerCase().includes(q) || s.codigo.toLowerCase().includes(q) || s.descripcion.toLowerCase().includes(q);
      return okCat && okTxt;
    });
  }

  verFicha(simbolo: SimboloCatalogo) {
    this.simboloSeleccionado = { ...simbolo };
  }
}