import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Proyecto, EstadoProyecto } from '../../models/modelos';

@Component({
  selector: 'app-proyecto-card',
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, FormsModule],
  templateUrl: './proyecto-card.html',
  styleUrl: './proyecto-card.css'
})
export class ProyectoCard {
  @Input({ required: true }) proyecto!: Proyecto;
  @Output() eliminar = new EventEmitter<number>();
  @Output() cambiarEstado = new EventEmitter<{ id: number; estado: EstadoProyecto }>();

  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];

  getClaseEstado(estado: EstadoProyecto): string {
    const mapa: Record<EstadoProyecto, string> = {
      'En diseño': 'bg-info text-dark',
      'En proceso': 'bg-warning text-dark',
      'Calculado': 'bg-primary text-white',
      'Finalizado': 'bg-success text-white',
      'Cancelado': 'bg-danger text-white'
    };
    return mapa[estado] || 'bg-secondary text-white';
  }

  onSeleccionarEstado(nuevoEstado: EstadoProyecto) {
    if (this.proyecto.id) {
      this.proyecto.estado = nuevoEstado;
      this.cambiarEstado.emit({ id: this.proyecto.id, estado: nuevoEstado });
    }
  }

  onEliminar() {
    if (this.proyecto.id) {
      this.eliminar.emit(this.proyecto.id);
    }
  }
}