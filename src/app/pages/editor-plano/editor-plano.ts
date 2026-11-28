import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ProyectoService } from '../../services/proyecto';
import { PlanoService } from '../../services/plano';
import { SimboloService } from '../../services/simbolo';
import { CableadoService } from '../../services/cableado';
import {
  Proyecto, Ambiente, TipoAmbiente, ElementoArquitectonico,
  SimboloCatalogo, SimboloPlano, RecorridoCable,
  PuntoRuta, ConfiguracionElectrica, CategoriaSimbolo
} from '../../models/modelos';

type HerramientaActiva = 'seleccionar' | 'pared' | 'puerta' | 'ventana' | 'cable';

@Component({
  selector: 'app-editor-plano',
  imports: [RouterLink, FormsModule, DecimalPipe],
  templateUrl: './editor-plano.html',
  styleUrl: './editor-plano.css'
})
export class EditorPlano implements OnInit {
  proyectoId!: number;
  proyecto?: Proyecto;
  config!: ConfiguracionElectrica;

  // Capas del plano
  ambientes: Ambiente[] = [];
  elementosArq: ElementoArquitectonico[] = [];
  simbolosPlano: SimboloPlano[] = [];
  cables: RecorridoCable[] = [];

  // Catálogo para barra lateral
  catalogoSimbolos: SimboloCatalogo[] = [];
  categoriaFiltro: CategoriaSimbolo | 'TODAS' = 'TODAS';
  categoriasLista: (CategoriaSimbolo | 'TODAS')[] = [
    'TODAS', 'Iluminación', 'Interruptores', 'Tomacorrientes',
    'Cajas y distribución', 'Protección eléctrica', 'Otros elementos'
  ];

  // Herramientas y estado del canvas
  herramienta: HerramientaActiva = 'seleccionar';
  zoom = 1;
  snapCuadricula = true;
  gridSize = 20;

  // Selección y arrastre (ambientes, símbolos, puertas/paredes/ventanas y cables)
  seleccionTipo: 'ambiente' | 'simbolo' | 'arq' | 'cable' | null = null;
  seleccionId: number | null = null;
  arrastrando = false;
  offsetDragX = 0;
  offsetDragY = 0;
  puntoPrevioDrag: PuntoRuta = { x: 0, y: 0 };

  // Dibujo temporal
  puntoInicioDibujo: PuntoRuta | null = null;
  puntosCableActual: PuntoRuta[] = [];
  cursorActual: PuntoRuta = { x: 0, y: 0 };

  // Parámetros visuales del trazado de cable
  cableEtiqueta = 'Fase (L)';
  cableColorHex = '#dc2626';
  cableCircuito = 'C1 - General';

  // Formulario nuevo ambiente
  nuevoAmbNombre = 'Dormitorio';
  nuevoAmbTipo: TipoAmbiente = 'Dormitorio';
  nuevoAmbLargo = 4;
  nuevoAmbAncho = 3.5;
  nuevoAmbAltura = 2.7;
  tiposAmbiente: TipoAmbiente[] = [
    'Habitación', 'Dormitorio', 'Cocina', 'Baño',
    'Sala', 'Comedor', 'Pasillo', 'Garaje', 'Patio', 'Personalizado'
  ];

  pilaUndo: string[] = [];
  pilaRedo: string[] = [];
  mensajeEstado = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private proyectoService: ProyectoService,
    private planoService: PlanoService,
    private simboloService: SimboloService,
    private cableadoService: CableadoService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    this.proyectoId = Number(this.route.snapshot.paramMap.get('id'));
    this.config = await this.planoService.obtenerConfiguracion();
    this.catalogoSimbolos = this.simboloService.obtenerCatalogo();
    await this.cargarPlanoCompleto();
  }

  async cargarPlanoCompleto() {
    this.proyecto = await this.proyectoService.obtenerPorId(this.proyectoId);
    if (!this.proyecto) {
      this.router.navigate(['/proyectos']);
      return;
    }
    this.ambientes = await this.planoService.obtenerAmbientes(this.proyectoId);
    this.elementosArq = await this.planoService.obtenerElementosArq(this.proyectoId);
    this.simbolosPlano = await this.simboloService.obtenerSimbolosPlano(this.proyectoId);
    this.cables = await this.cableadoService.obtenerCables(this.proyectoId);
    this.cdr.detectChanges();
  }

  get catalogoFiltrado(): SimboloCatalogo[] {
    if (this.categoriaFiltro === 'TODAS') return this.catalogoSimbolos;
    return this.catalogoSimbolos.filter(s => s.categoria === this.categoriaFiltro);
  }

  get ambienteSeleccionado(): Ambiente | undefined {
    return this.seleccionTipo === 'ambiente' ? this.ambientes.find(a => a.id === this.seleccionId) : undefined;
  }

  get simboloSeleccionado(): SimboloPlano | undefined {
    return this.seleccionTipo === 'simbolo' ? this.simbolosPlano.find(s => s.id === this.seleccionId) : undefined;
  }

  get elementoArqSeleccionado(): ElementoArquitectonico | undefined {
    return this.seleccionTipo === 'arq' ? this.elementosArq.find(e => e.id === this.seleccionId) : undefined;
  }

  get cableSeleccionado(): RecorridoCable | undefined {
    return this.seleccionTipo === 'cable' ? this.cables.find(c => c.id === this.seleccionId) : undefined;
  }

  contarEnPlano(codigo: string): number {
    return this.simbolosPlano.filter(s => s.codigo === codigo).length;
  }

  seleccionarColorPredefinido(etiqueta: string, hex: string) {
    this.cableEtiqueta = etiqueta;
    this.cableColorHex = hex;
  }

  // --- Snapshot Undo / Redo ---
  private guardarSnapshotUndo() {
    const estado = JSON.stringify({
      ambientes: this.ambientes,
      elementosArq: this.elementosArq,
      simbolosPlano: this.simbolosPlano,
      cables: this.cables
    });
    this.pilaUndo.push(estado);
    if (this.pilaUndo.length > 25) this.pilaUndo.shift();
    this.pilaRedo = [];
  }

  async deshacer() {
    if (this.pilaUndo.length === 0) return;
    const actual = JSON.stringify({
      ambientes: this.ambientes, elementosArq: this.elementosArq,
      simbolosPlano: this.simbolosPlano, cables: this.cables
    });
    this.pilaRedo.push(actual);
    const previo = JSON.parse(this.pilaUndo.pop()!);
    await this.restaurarSnapshot(previo);
  }

  async rehacer() {
    if (this.pilaRedo.length === 0) return;
    const actual = JSON.stringify({
      ambientes: this.ambientes, elementosArq: this.elementosArq,
      simbolosPlano: this.simbolosPlano, cables: this.cables
    });
    this.pilaUndo.push(actual);
    const siguiente = JSON.parse(this.pilaRedo.pop()!);
    await this.restaurarSnapshot(siguiente);
  }

  private async restaurarSnapshot(snap: any) {
    await this.planoService.limpiarPlanoCompleto(this.proyectoId);
    for (const a of snap.ambientes) { delete a.id; await this.planoService.guardarAmbiente(a); }
    for (const e of snap.elementosArq) { delete e.id; await this.planoService.guardarElementoArq(e); }
    for (const s of snap.simbolosPlano) { delete s.id; await this.simboloService.agregarSimboloAlPlano(s); }
    for (const c of snap.cables) { delete c.id; await this.cableadoService.guardarCable(c); }
    await this.cargarPlanoCompleto();
  }

  private ajustarGrid(valor: number): number {
    if (!this.snapCuadricula) return Math.round(valor);
    return Math.round(valor / this.gridSize) * this.gridSize;
  }

  private obtenerCoordsSvg(event: MouseEvent): PuntoRuta {
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const rawX = (event.clientX - rect.left) / this.zoom;
    const rawY = (event.clientY - rect.top) / this.zoom;
    return { x: this.ajustarGrid(rawX), y: this.ajustarGrid(rawY) };
  }

  // --- Ambientes ---
  async agregarAmbiente() {
    if (this.nuevoAmbLargo <= 0 || this.nuevoAmbAncho <= 0) return;
    this.guardarSnapshotUndo();

    const coloresPorTipo: Record<string, string> = {
      'Sala': '#e0f2fe', 'Comedor': '#e0e7ff', 'Dormitorio': '#fef9c3',
      'Cocina': '#dcfce7', 'Baño': '#cffafe', 'Pasillo': '#f1f5f9',
      'Garaje': '#e2e8f0', 'Patio': '#ecfccb'
    };

    const nuevo: Ambiente = {
      proyectoId: this.proyectoId,
      nombre: this.nuevoAmbNombre || this.nuevoAmbTipo,
      tipo: this.nuevoAmbTipo,
      largo: Number(this.nuevoAmbLargo),
      ancho: Number(this.nuevoAmbAncho),
      altura: Number(this.nuevoAmbAltura || 2.7),
      superficie: Number((this.nuevoAmbLargo * this.nuevoAmbAncho).toFixed(2)),
      x: 60 + (this.ambientes.length * 30),
      y: 60 + (this.ambientes.length * 30),
      color: coloresPorTipo[this.nuevoAmbTipo] || '#f8fafc'
    };

    const id = await this.planoService.guardarAmbiente(nuevo);
    await this.cargarPlanoCompleto();
    this.seleccionTipo = 'ambiente';
    this.seleccionId = id;
    this.notificar(`Ambiente "${nuevo.nombre}" (${nuevo.superficie} m²) agregado.`);
  }

  async actualizarAmbienteSeleccionado() {
    const amb = this.ambienteSeleccionado;
    if (!amb) return;
    await this.planoService.guardarAmbiente(amb);
    await this.cargarPlanoCompleto();
  }

  // --- Insertar puerta rápida con 1 clic ---
  async insertarPuertaRapida() {
    this.guardarSnapshotUndo();
    const id = await this.planoService.guardarElementoArq({
      proyectoId: this.proyectoId,
      tipo: 'puerta',
      x1: 160,
      y1: 160,
      x2: 200,
      y2: 160,
      anchoMetros: 0.9,
      rotacion: 0
    });
    await this.cargarPlanoCompleto();
    this.herramienta = 'seleccionar';
    this.seleccionTipo = 'arq';
    this.seleccionId = id;
    this.notificar('Puerta insertada. Arrástrala con el mouse hasta su ubicación.');
  }

  // --- Símbolos Eléctricos ---
  async colocarSimboloEnPlano(item: SimboloCatalogo, x = 220, y = 180) {
    this.guardarSnapshotUndo();
    const nuevo: SimboloPlano = {
      proyectoId: this.proyectoId,
      codigo: item.codigo,
      nombre: item.nombre,
      categoria: item.categoria,
      x: this.ajustarGrid(x),
      y: this.ajustarGrid(y),
      rotacion: 0,
      circuito: item.categoria === 'Iluminación' ? 'C1 - Iluminación' : 'C2 - Tomacorrientes',
      potenciaWatts: item.potenciaWatts,
      alturaInstalacionM: item.alturaInstalacionM
    };
    const id = await this.simboloService.agregarSimboloAlPlano(nuevo);
    await this.cargarPlanoCompleto();
    this.seleccionTipo = 'simbolo';
    this.seleccionId = id;
    this.herramienta = 'seleccionar';
  }

  onDragStartCatalogo(event: DragEvent, item: SimboloCatalogo) {
    event.dataTransfer?.setData('application/json', JSON.stringify(item));
  }

  onDragOverCanvas(event: DragEvent) {
    event.preventDefault();
  }

  async onDropCanvas(event: DragEvent) {
    event.preventDefault();
    const data = event.dataTransfer?.getData('application/json');
    if (!data) return;
    const item: SimboloCatalogo = JSON.parse(data);
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const x = (event.clientX - rect.left) / this.zoom;
    const y = (event.clientY - rect.top) / this.zoom;
    await this.colocarSimboloEnPlano(item, x, y);
  }

  async actualizarSimboloSeleccionado() {
    const sim = this.simboloSeleccionado;
    if (!sim) return;
    await this.simboloService.actualizarSimboloPlano(sim);
  }

  // --- Eventos de ratón sobre el SVG ---
  async onCanvasMouseDown(event: MouseEvent) {
    const pt = this.obtenerCoordsSvg(event);

    if (this.herramienta === 'pared' || this.herramienta === 'puerta' || this.herramienta === 'ventana') {
      if (!this.puntoInicioDibujo) {
        this.puntoInicioDibujo = pt;
      } else {
        this.guardarSnapshotUndo();
        const distPx = Math.hypot(pt.x - this.puntoInicioDibujo.x, pt.y - this.puntoInicioDibujo.y);
        const anchoM = Number((distPx / (this.config?.escalaPixelesPorMetro || 40)).toFixed(2)) || 0.9;
        const id = await this.planoService.guardarElementoArq({
          proyectoId: this.proyectoId,
          tipo: this.herramienta,
          x1: this.puntoInicioDibujo.x,
          y1: this.puntoInicioDibujo.y,
          x2: pt.x === this.puntoInicioDibujo.x && pt.y === this.puntoInicioDibujo.y ? pt.x + 40 : pt.x,
          y2: pt.y,
          anchoMetros: anchoM,
          rotacion: 0
        });
        this.puntoInicioDibujo = null;
        await this.cargarPlanoCompleto();
        this.seleccionTipo = 'arq';
        this.seleccionId = id;
      }
      return;
    }

    if (this.herramienta === 'cable') {
      this.puntosCableActual.push(pt);
      return;
    }

    if ((event.target as Element).tagName === 'svg' || (event.target as Element).classList.contains('grid-bg')) {
      this.seleccionTipo = null;
      this.seleccionId = null;
    }
  }

  onCanvasMouseMove(event: MouseEvent) {
    const pt = this.obtenerCoordsSvg(event);
    this.cursorActual = pt;

    if (this.arrastrando && this.seleccionTipo && this.seleccionId) {
      if (this.seleccionTipo === 'ambiente') {
        const amb = this.ambientes.find(a => a.id === this.seleccionId);
        if (amb) {
          amb.x = this.ajustarGrid(pt.x - this.offsetDragX);
          amb.y = this.ajustarGrid(pt.y - this.offsetDragY);
        }
      } else if (this.seleccionTipo === 'simbolo') {
        const sim = this.simbolosPlano.find(s => s.id === this.seleccionId);
        if (sim) {
          sim.x = pt.x;
          sim.y = pt.y;
        }
      } else if (this.seleccionTipo === 'arq') {
        const arq = this.elementosArq.find(e => e.id === this.seleccionId);
        if (arq) {
          const dx = pt.x - this.puntoPrevioDrag.x;
          const dy = pt.y - this.puntoPrevioDrag.y;
          arq.x1 += dx;
          arq.y1 += dy;
          arq.x2 += dx;
          arq.y2 += dy;
          this.puntoPrevioDrag = { ...pt };
        }
      } else if (this.seleccionTipo === 'cable') {
        const cab = this.cables.find(c => c.id === this.seleccionId);
        if (cab) {
          const dx = pt.x - this.puntoPrevioDrag.x;
          const dy = pt.y - this.puntoPrevioDrag.y;
          cab.puntos = cab.puntos.map(p => ({ x: p.x + dx, y: p.y + dy }));
          this.puntoPrevioDrag = { ...pt };
        }
      }
    }
  }

  async onCanvasMouseUp() {
    if (this.arrastrando) {
      this.arrastrando = false;
      if (this.seleccionTipo === 'ambiente' && this.ambienteSeleccionado) {
        await this.planoService.guardarAmbiente(this.ambienteSeleccionado);
      } else if (this.seleccionTipo === 'simbolo' && this.simboloSeleccionado) {
        await this.simboloService.actualizarSimboloPlano(this.simboloSeleccionado);
      } else if (this.seleccionTipo === 'arq' && this.elementoArqSeleccionado) {
        await this.planoService.guardarElementoArq(this.elementoArqSeleccionado);
      } else if (this.seleccionTipo === 'cable' && this.cableSeleccionado) {
        await this.cableadoService.guardarCable(this.cableSeleccionado);
      }
    }
  }

  async onCanvasDblClick() {
    if (this.herramienta === 'cable' && this.puntosCableActual.length >= 2) {
      await this.finalizarTrazoCable();
    }
  }

  iniciarArrastreElemento(event: MouseEvent, tipo: 'ambiente' | 'simbolo' | 'arq' | 'cable', id: number, elX = 0, elY = 0) {
    event.stopPropagation();

    // Si estamos trazando cable y hacemos clic sobre un símbolo, engancha su punto exacto
    if (this.herramienta === 'cable' && tipo === 'simbolo') {
      const sim = this.simbolosPlano.find(s => s.id === id);
      if (sim) {
        this.puntosCableActual.push({ x: sim.x, y: sim.y });
      }
      return;
    }

    if (this.herramienta !== 'seleccionar') return;
    this.seleccionTipo = tipo;
    this.seleccionId = id;

    this.guardarSnapshotUndo();
    this.arrastrando = true;
    this.offsetDragX = this.cursorActual.x - elX;
    this.offsetDragY = this.cursorActual.y - elY;
    this.puntoPrevioDrag = { ...this.cursorActual };
  }

  async finalizarTrazoCable() {
    if (this.puntosCableActual.length < 2) {
      this.puntosCableActual = [];
      return;
    }
    this.guardarSnapshotUndo();

    await this.cableadoService.guardarCable({
      proyectoId: this.proyectoId,
      puntos: [...this.puntosCableActual],
      tipoConductor: this.cableEtiqueta,
      colorHex: this.cableColorHex,
      circuito: this.cableCircuito
    });

    this.puntosCableActual = [];
    await this.cargarPlanoCompleto();
    this.notificar(`Recorrido de cable "${this.cableEtiqueta}" dibujado en el plano.`);
  }

  cancelarDibujoActual() {
    this.puntoInicioDibujo = null;
    this.puntosCableActual = [];
  }

  // --- Acciones sobre elemento seleccionado ---
  async girarSeleccionado() {
    if (this.seleccionTipo === 'simbolo' && this.simboloSeleccionado) {
      this.guardarSnapshotUndo();
      this.simboloSeleccionado.rotacion = (this.simboloSeleccionado.rotacion + 45) % 360;
      await this.simboloService.actualizarSimboloPlano(this.simboloSeleccionado);
    } else if (this.seleccionTipo === 'arq' && this.elementoArqSeleccionado) {
      this.guardarSnapshotUndo();
      const el = this.elementoArqSeleccionado;
      el.rotacion = ((el.rotacion || 0) + 90) % 360;
      // Girar segmento 90 grados alrededor de (x1, y1)
      const dx = el.x2 - el.x1;
      const dy = el.y2 - el.y1;
      el.x2 = el.x1 - dy;
      el.y2 = el.y1 + dx;
      await this.planoService.guardarElementoArq(el);
    }
  }

  async duplicarSeleccionado() {
    if (this.seleccionTipo === 'simbolo' && this.simboloSeleccionado) {
      this.guardarSnapshotUndo();
      const copia: SimboloPlano = {
        ...this.simboloSeleccionado,
        id: undefined,
        x: this.simboloSeleccionado.x + 30,
        y: this.simboloSeleccionado.y + 30
      };
      const nuevoId = await this.simboloService.agregarSimboloAlPlano(copia);
      await this.cargarPlanoCompleto();
      this.seleccionId = nuevoId;
      this.notificar('Símbolo duplicado y contabilizado.');
    }
  }

  async eliminarSeleccionado() {
    if (!this.seleccionTipo || !this.seleccionId) return;
    this.guardarSnapshotUndo();

    if (this.seleccionTipo === 'ambiente') {
      await this.planoService.eliminarAmbiente(this.seleccionId, this.proyectoId);
    } else if (this.seleccionTipo === 'simbolo') {
      await this.simboloService.eliminarSimboloPlano(this.seleccionId, this.proyectoId);
    } else if (this.seleccionTipo === 'arq') {
      await this.planoService.eliminarElementoArq(this.seleccionId);
    } else if (this.seleccionTipo === 'cable') {
      await this.cableadoService.eliminarCable(this.seleccionId);
    }

    this.seleccionTipo = null;
    this.seleccionId = null;
    await this.cargarPlanoCompleto();
    this.notificar('Elemento eliminado del plano.');
  }

  async limpiarAreaTrabajo() {
    if (confirm('¿Desea borrar todos los ambientes, puertas, símbolos y trazos de cable de este plano?')) {
      this.guardarSnapshotUndo();
      await this.planoService.limpiarPlanoCompleto(this.proyectoId);
      this.seleccionTipo = null;
      this.seleccionId = null;
      await this.cargarPlanoCompleto();
      this.notificar('Área de trabajo limpia.');
    }
  }

  async guardarPlanoManual() {
    await this.planoService.recalcularTotalesProyecto(this.proyectoId);
    this.notificar('Plano guardado permanentemente en IndexedDB.');
  }

  imprimirPlano() {
    window.print();
  }

  formatearPuntosPolyline(puntos: PuntoRuta[]): string {
    return puntos.map(p => `${p.x},${p.y}`).join(' ');
  }

  private notificar(msg: string) {
    this.mensajeEstado = msg;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensajeEstado = '';
      this.cdr.detectChanges();
    }, 3500);
  }
}