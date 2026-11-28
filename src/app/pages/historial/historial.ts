import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { Proyecto, EstadoProyecto } from '../../models/modelos';

@Component({
  selector: 'app-historial',
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe, NgClass],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class Historial implements OnInit {
  proyectos: Proyecto[] = [];
  filtrados: Proyecto[] = [];
  filtroEstado = 'TODOS';
  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];

  constructor(private proyectoService: ProyectoService) {}

  async ngOnInit() {
    this.proyectos = await this.proyectoService.obtenerTodos();
    this.filtrar();
  }

  filtrar() {
    this.filtrados = this.filtroEstado === 'TODOS'
      ? this.proyectos
      : this.proyectos.filter(p => p.estado === this.filtroEstado);
  }

  badgeEstado(estado: string): string {
    switch (estado) {
      case 'En diseño': return 'bg-info text-dark';
      case 'En proceso': return 'bg-warning text-dark';
      case 'Calculado': return 'bg-primary';
      case 'Finalizado': return 'bg-success';
      case 'Cancelado': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }
}