import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { PlanoService } from '../../services/plano';
import { SimboloService } from '../../services/simbolo';
import { CableadoService } from '../../services/cableado';
import { CalculoMaterialService } from '../../services/calculo-material';
import {
  Proyecto, Ambiente, SimboloPlano, RecorridoCable, CalculoGuardado, EstadoProyecto
} from '../../models/modelos';

@Component({
  selector: 'app-proyecto-detalle',
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe, DecimalPipe, NgClass],
  templateUrl: './proyecto-detalle.html',
  styleUrl: './proyecto-detalle.css'
})
export class ProyectoDetalle implements OnInit {
  proyecto?: Proyecto;
  ambientes: Ambiente[] = [];
  simbolos: SimboloPlano[] = [];
  cables: RecorridoCable[] = [];
  calculos: CalculoGuardado[] = [];
  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];

  cargando = true;
  noEncontrado = false;
  mensajeAccion = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proyectoService: ProyectoService,
    private planoService: PlanoService,
    private simboloService: SimboloService,
    private cableadoService: CableadoService,
    private calculoService: CalculoMaterialService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      const id = Number(params.get('id'));
      if (!id || isNaN(id)) {
        this.cargando = false;
        this.noEncontrado = true;
        this.cdr.detectChanges();
        return;
      }
      await this.cargarDetalle(id);
    });
  }

  async cargarDetalle(id: number) {
    this.cargando = true;
    this.noEncontrado = false;
    this.cdr.detectChanges();

    try {
      this.proyecto = await this.proyectoService.obtenerPorId(id);
      if (!this.proyecto) {
        this.noEncontrado = true;
        return;
      }

      this.ambientes = await this.planoService.obtenerAmbientes(id);
      this.simbolos = await this.simboloService.obtenerSimbolosPlano(id);
      this.cables = await this.cableadoService.obtenerCables(id);
      this.calculos = await this.calculoService.obtenerCalculosPorProyecto(id);
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  badgeEstado(estado: EstadoProyecto): string {
    const mapa: Record<EstadoProyecto, string> = {
      'En diseño': 'bg-info text-dark',
      'En proceso': 'bg-warning text-dark',
      'Calculado': 'bg-primary text-white',
      'Finalizado': 'bg-success text-white',
      'Cancelado': 'bg-danger text-white'
    };
    return mapa[estado] || 'bg-secondary text-white';
  }

  async actualizarEstado(nuevoEstado?: EstadoProyecto) {
    if (!this.proyecto?.id) return;
    if (nuevoEstado) {
      this.proyecto.estado = nuevoEstado;
    }
    await this.proyectoService.actualizar(this.proyecto.id, { estado: this.proyecto.estado });
    this.mostrarMensaje(`Estado del proyecto actualizado a "${this.proyecto.estado}".`);
  }

  async guardarDatosGenerales() {
    if (!this.proyecto?.id) return;
    await this.proyectoService.actualizar(this.proyecto.id, {
      nombre: this.proyecto.nombre,
      propietario: this.proyecto.propietario,
      direccion: this.proyecto.direccion,
      descripcion: this.proyecto.descripcion,
      cantidadAmbientes: this.proyecto.cantidadAmbientes,
      superficieAproximada: this.proyecto.superficieAproximada,
      estado: this.proyecto.estado
    });
    this.mostrarMensaje('Datos generales del proyecto guardados correctamente.');
  }

  async eliminarProyecto() {
    if (!this.proyecto?.id) return;
    if (confirm(`¿Desea eliminar permanentemente "${this.proyecto.nombre}" y todos sus planos y cálculos?`)) {
      await this.proyectoService.eliminar(this.proyecto.id);
      this.router.navigate(['/proyectos']);
    }
  }

  private mostrarMensaje(texto: string) {
    this.mensajeAccion = texto;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensajeAccion = '';
      this.cdr.detectChanges();
    }, 3500);
  }
}