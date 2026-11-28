import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { CalculoMaterialService } from '../../services/calculo-material';
import { PresupuestoService } from '../../services/presupuesto';
import { PlanoService } from '../../services/plano';
import {
  Proyecto, CalculoGuardado, ConfiguracionElectrica
} from '../../models/modelos';

@Component({
  selector: 'app-calculo-material',
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  templateUrl: './calculo-material.html',
  styleUrl: './calculo-material.css'
})
export class CalculoMaterial implements OnInit {
  proyectos: Proyecto[] = [];
  proyectoSeleccionadoId!: number;
  proyectoActual?: Proyecto;
  config!: ConfiguracionElectrica;

  calculoActual?: CalculoGuardado;
  historialCalculos: CalculoGuardado[] = [];
  mensajeGuardado = '';

  nuevoMatNombre = '';
  nuevoMatCategoria = 'Cajas y Canalización';
  nuevoMatUnidad = 'Pieza';
  nuevoMatCantidad = 1;
  nuevoMatPrecio = 10;

  constructor(
    private route: ActivatedRoute,
    private proyectoService: ProyectoService,
    private calculoService: CalculoMaterialService,
    private presupuestoService: PresupuestoService,
    private planoService: PlanoService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.config = await this.planoService.obtenerConfiguracion();
    this.proyectos = await this.proyectoService.obtenerTodos();

    const idRuta = Number(this.route.snapshot.paramMap.get('id'));
    if (idRuta && !isNaN(idRuta)) {
      this.proyectoSeleccionadoId = idRuta;
    } else if (this.proyectos.length > 0) {
      this.proyectoSeleccionadoId = this.proyectos[0].id!;
    }

    if (this.proyectoSeleccionadoId) {
      await this.ejecutarCalculoDesdePlano();
    }
    this.cdr.detectChanges();
  }

  async cambiarProyecto() {
    if (this.proyectoSeleccionadoId) {
      await this.ejecutarCalculoDesdePlano();
    }
  }

  async ejecutarCalculoDesdePlano() {
    const id = Number(this.proyectoSeleccionadoId);
    this.proyectoActual = await this.proyectoService.obtenerPorId(id);
    this.calculoActual = await this.calculoService.generarCalculoDesdePlano(id);
    this.historialCalculos = await this.calculoService.obtenerCalculosPorProyecto(id);
    this.cdr.detectChanges();
  }

  recalcularPresupuesto() {
    if (!this.calculoActual) return;
    this.calculoActual = this.presupuestoService.recalcularTotales(this.calculoActual);
  }

  agregarMaterialComplementario() {
    if (!this.calculoActual || !this.nuevoMatNombre.trim() || this.nuevoMatCantidad <= 0) return;

    this.calculoActual.materiales.push({
      codigo: 'MAN-' + (this.calculoActual.materiales.length + 1),
      nombre: this.nuevoMatNombre.trim(),
      categoria: this.nuevoMatCategoria,
      unidad: this.nuevoMatUnidad,
      cantidad: Number(this.nuevoMatCantidad),
      precioUnitario: Number(this.nuevoMatPrecio),
      subtotal: Number((this.nuevoMatCantidad * this.nuevoMatPrecio).toFixed(2)),
      esManual: true
    });

    this.recalcularPresupuesto();
    this.nuevoMatNombre = '';
    this.nuevoMatCantidad = 1;
    this.nuevoMatPrecio = 10;
  }

  eliminarFilaMaterial(index: number) {
    if (!this.calculoActual) return;
    this.calculoActual.materiales.splice(index, 1);
    this.recalcularPresupuesto();
  }

  async guardarCalculoEnIndexedDB() {
    if (!this.calculoActual) return;
    this.recalcularPresupuesto();
    this.calculoActual.fecha = new Date().toISOString();
    delete this.calculoActual.id;

    await this.calculoService.guardarCalculo(this.calculoActual);
    this.historialCalculos = await this.calculoService.obtenerCalculosPorProyecto(this.proyectoSeleccionadoId);
    this.mensajeGuardado = 'Cómputo de carga, protecciones y presupuesto guardado en IndexedDB.';
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensajeGuardado = '';
      this.cdr.detectChanges();
    }, 4000);
  }

  cargarCalculoAnterior(calc: CalculoGuardado) {
    this.calculoActual = JSON.parse(JSON.stringify(calc));
  }

  exportarPDFImprimir() {
    window.print();
  }
}