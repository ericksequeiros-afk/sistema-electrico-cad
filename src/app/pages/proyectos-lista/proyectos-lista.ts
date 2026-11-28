import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProyectoService } from '../../services/proyecto';
import { Proyecto, EstadoProyecto } from '../../models/modelos';
import { ProyectoCard } from '../../components/proyecto-card/proyecto-card';

@Component({
  selector: 'app-proyectos-lista',
  imports: [FormsModule, RouterLink, ProyectoCard],
  templateUrl: './proyectos-lista.html',
  styleUrl: './proyectos-lista.css'
})
export class ProyectosLista implements OnInit {
  todosProyectos: Proyecto[] = [];
  proyectosFiltrados: Proyecto[] = [];

  busquedaTexto = '';
  filtroEstado: string = 'TODOS';
  filtroFecha: string = '';

  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];

  constructor(
    private proyectoService: ProyectoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.cargarProyectos();
  }

  async cargarProyectos() {
    this.todosProyectos = await this.proyectoService.obtenerTodos();
    this.aplicarFiltros();
    this.cdr.detectChanges();
  }

  aplicarFiltros() {
    const texto = this.busquedaTexto.toLowerCase().trim();

    this.proyectosFiltrados = this.todosProyectos.filter(p => {
      const coincideTexto = !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.codigo.toLowerCase().includes(texto) ||
        p.propietario.toLowerCase().includes(texto);

      const coincideEstado = this.filtroEstado === 'TODOS' || p.estado === this.filtroEstado;

      const fechaProyecto = p.fechaCreacion.slice(0, 10);
      const coincideFecha = !this.filtroFecha || fechaProyecto === this.filtroFecha;

      return coincideTexto && coincideEstado && coincideFecha;
    });
  }

  limpiarFiltros() {
    this.busquedaTexto = '';
    this.filtroEstado = 'TODOS';
    this.filtroFecha = '';
    this.aplicarFiltros();
  }

  async cambiarEstado(id: number | undefined, nuevoEstado: EstadoProyecto) {
    if (!id) return;
    await this.proyectoService.actualizar(id, { estado: nuevoEstado });
    await this.cargarProyectos();
  }

  irADetalle(id: number) {
    this.router.navigate(['/proyectos', id]);
  }

  irAEditor(id: number) {
    this.router.navigate(['/proyectos', id, 'editor']);
  }

  async confirmarEliminar(proyecto: Proyecto) {
    if (confirm(`¿Confirma que desea eliminar permanentemente el proyecto "${proyecto.nombre}" (${proyecto.codigo})?`)) {
      await this.proyectoService.eliminar(proyecto.id!);
      await this.cargarProyectos();
    }
  }
}