import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { CalculoMaterialService } from '../../services/calculo-material';
import { Proyecto, EstadoProyecto } from '../../models/modelos';
import { ProyectoCard } from '../../components/proyecto-card/proyecto-card';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, ProyectoCard],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio implements OnInit {
  proyectos: Proyecto[] = [];
  ultimosProyectos: Proyecto[] = [];
  totalProyectos = 0;
  totalSuperficie = 0;
  totalAccesorios = 0;
  totalPresupuestado = 0;
  calculosRealizados = 0;

  constructor(
    private proyectoService: ProyectoService,
    private calculoService: CalculoMaterialService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.cargarDashboard();
  }

  async cargarDashboard() {
    this.proyectos = await this.proyectoService.obtenerTodos();
    this.ultimosProyectos = this.proyectos.slice(0, 3);
    this.totalProyectos = this.proyectos.length;
    this.totalSuperficie = this.proyectos.reduce((acc, p) => acc + (p.superficieAproximada || 0), 0);
    this.totalAccesorios = this.proyectos.reduce((acc, p) => acc + (p.cantidadAccesorios || 0), 0);
    this.totalPresupuestado = this.proyectos.reduce((acc, p) => acc + (p.totalEstimado || 0), 0);
    const calculos = await this.calculoService.obtenerTodosLosCalculos();
    this.calculosRealizados = calculos.length;
  }

  irADetalle(id: number) {
    this.router.navigate(['/proyectos', id]);
  }

  irAEditor(id: number) {
    this.router.navigate(['/proyectos', id, 'editor']);
  }

  async confirmarEliminar(proyecto: Proyecto) {
    if (confirm(`¿Está seguro de eliminar el proyecto "${proyecto.nombre}" y todo su plano asociado?`)) {
      await this.proyectoService.eliminar(proyecto.id!);
      await this.cargarDashboard();
    }
  }
  async cambiarEstadoProyecto(evento: { id: number; estado: EstadoProyecto }) {
    await this.proyectoService.actualizar(evento.id, { estado: evento.estado });
    await this.cargarDashboard();
  }
}