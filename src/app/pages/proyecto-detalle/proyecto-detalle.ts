import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { PlanoService } from '../../services/plano';
import { SimboloService } from '../../services/simbolo';
import { CalculoMaterialService } from '../../services/calculo-material';
import {
  Proyecto, Ambiente, SimboloPlano, CalculoGuardado, EstadoProyecto
} from '../../models/modelos';

@Component({
  selector: 'app-proyecto-detalle',
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './proyecto-detalle.html',
  styleUrl: './proyecto-detalle.css'
})
export class ProyectoDetalle implements OnInit {
  proyecto?: Proyecto;
  ambientes: Ambiente[] = [];
  simbolos: SimboloPlano[] = [];
  calculos: CalculoGuardado[] = [];
  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];
  cargando = true;
  mensajeEstado = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proyectoService: ProyectoService,
    private planoService: PlanoService,
    private simboloService: SimboloService,
    private calculoService: CalculoMaterialService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      const id = Number(params.get('id'));
      if (!id || isNaN(id)) {
        this.router.navigate(['/proyectos']);
        return;
      }
      await this.cargarDetalle(id);
    });
  }

  async cargarDetalle(id: number) {
    this.cargando = true;
    this.cdr.detectChanges();

    try {
      this.proyecto = await this.proyectoService.obtenerPorId(id);
      if (!this.proyecto) {
        this.router.navigate(['/proyectos']);
        return;
      }

      this.ambientes = await this.planoService.obtenerAmbientes(id);
      this.simbolos = await this.simboloService.obtenerSimbolosPlano(id);
      this.calculos = await this.calculoService.obtenerCalculosPorProyecto(id);
    } finally {
      this.cargando = false;
      this.cdr.detectChanges();
    }
  }

  async actualizarEstado() {
    if (!this.proyecto?.id) return;
    await this.proyectoService.actualizar(this.proyecto.id, { estado: this.proyecto.estado });
    this.mensajeEstado = `Estado actualizado a "${this.proyecto.estado}".`;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensajeEstado = '';
      this.cdr.detectChanges();
    }, 3000);
  }

  async eliminarProyecto() {
    if (!this.proyecto?.id) return;
    if (confirm(`¿Desea eliminar permanentemente "${this.proyecto.nombre}" y todos sus planos y cálculos?`)) {
      await this.proyectoService.eliminar(this.proyecto.id);
      this.router.navigate(['/proyectos']);
    }
  }
}