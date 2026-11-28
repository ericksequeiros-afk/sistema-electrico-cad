export type EstadoProyecto = 'En diseño' | 'En proceso' | 'Calculado' | 'Finalizado' | 'Cancelado';

export type TipoAmbiente =
  | 'Habitación' | 'Dormitorio' | 'Cocina' | 'Baño'
  | 'Sala' | 'Comedor' | 'Pasillo' | 'Garaje' | 'Patio' | 'Personalizado';

export type CategoriaSimbolo =
  | 'Iluminación'
  | 'Interruptores'
  | 'Tomacorrientes'
  | 'Cajas y distribución'
  | 'Protección eléctrica'
  | 'Otros elementos';

export type TipoConductor = 'Fase' | 'Neutro' | 'Tierra' | 'Retorno' | 'Personalizado';

export interface Proyecto {
  id?: number;
  codigo: string;
  nombre: string;
  propietario: string;
  direccion: string;
  fechaCreacion: string;
  descripcion: string;
  cantidadAmbientes: number;
  superficieAproximada: number;
  estado: EstadoProyecto;
  totalEstimado?: number;
  cantidadAccesorios?: number;
}

export interface Ambiente {
  id?: number;
  proyectoId: number;
  nombre: string;
  tipo: TipoAmbiente;
  largo: number;
  ancho: number;
  altura: number;
  superficie: number;
  x: number;
  y: number;
  color: string;
}

export interface ElementoArquitectonico {
  id?: number;
  proyectoId: number;
  tipo: 'pared' | 'puerta' | 'ventana';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  anchoMetros: number;
  rotacion: number;
}

export interface SimboloCatalogo {
  codigo: string;
  nombre: string;
  categoria: CategoriaSimbolo;
  descripcion: string;
  iconoSvg: string;
  potenciaWatts: number;
  alturaInstalacionM: number;
}

export interface SimboloPlano {
  id?: number;
  proyectoId: number;
  codigo: string;
  nombre: string;
  categoria: CategoriaSimbolo;
  x: number;
  y: number;
  rotacion: number;
  circuito: string;
  potenciaWatts: number;
  alturaInstalacionM: number;
  etiqueta?: string;
}

export interface PuntoRuta {
  x: number;
  y: number;
}

export interface RecorridoCable {
  id?: number;
  proyectoId: number;
  puntos: PuntoRuta[];
  tipoConductor: string;
  colorHex: string;
  circuito: string;
}

export interface MaterialCatalogo {
  id?: number;
  codigo: string;
  nombre: string;
  categoria: string;
  unidad: string;
  precioUnitario: number;
  proveedor?: string;
}

export interface ItemMaterialCalculado {
  codigo: string;
  nombre: string;
  categoria: string;
  unidad: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  esManual?: boolean;
  esRecomendadoCarga?: boolean;
}

export interface RecomendacionCircuito {
  circuito: string;
  cantidadPuntos: number;
  potenciaTotalW: number;
  corrienteEstimadaA: number;
  termicoRecomendado: string;
  codigoMaterial: string;
  observacion: string;
}

export interface CalculoGuardado {
  id?: number;
  proyectoId: number;
  fecha: string;
  totalSimbolos: number;
  totalAccesorios: number;
  potenciaTotalW: number;
  corrienteTotalA: number;
  recomendacionesCarga: RecomendacionCircuito[];
  materiales: ItemMaterialCalculado[];
  manoDeObra: number;
  totalGeneral: number;
}

export interface ConfiguracionElectrica {
  escalaPixelesPorMetro: number;
  margenDesperdicioPorcentaje: number;
  tensionNominalV: number;
  alturaTechoDefectoM: number;
  alturaInterruptorM: number;
  alturaTomacorrienteM: number;
  alturaTableroM: number;
  coloresConductores: {
    Fase: string;
    Neutro: string;
    Tierra: string;
    Retorno: string;
    Adicional: string;
  };
  normativaReferencia: string;
}