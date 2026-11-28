# ⚡ ElectroCAD 2D — Sistema de Diseño y Cálculo de Instalaciones Eléctricas Domiciliarias

Aplicación web de ingeniería eléctrica domiciliaria desarrollada con **Angular**, **TypeScript**, **Bootstrap 5**, **Bootstrap Icons** e **IndexedDB (Dexie.js)**. Permite diseñar planos arquitectónicos y eléctricos en 2D, trazar conductores codificados por color, contabilizar accesorios automáticamente y generar presupuestos técnicos con cálculo comercial de rollos de 100 metros.

---

## Características Principales

- **Gestión Integral de Proyectos Eléctricos**:
  - Dashboard estadístico con métricas en tiempo real.
  - Consulta con búsqueda y filtros simultáneos (texto, estado y fecha).
  - Registro mediante **Formularios Reactivos** con validaciones en tiempo real.
  - Vista de detalle con rutas dinámicas (`/proyectos/:id`), actualización de estados e historial consolidado.
- **Editor Gráfico de Planos CAD 2D (SVG Interactivo)**:
  - Creación y redimensionamiento de ambientes escalados con cálculo automático de superficie ($m^2$).
  - Dibujo de elementos arquitectónicos: paredes, puertas con arco de apertura y ventanas.
  - Biblioteca de **31 símbolos eléctricos normalizados** organizados en 6 categorías (Iluminación, Interruptores, Tomacorrientes, Cajas y distribución, Protección eléctrica y Otros elementos) con soporte de clic y *Drag & Drop*.
  - Herramientas CAD: Seleccionar, Mover, Girar $45^\circ$, Duplicar, Eliminar, Zoom (+/-), Ajuste a cuadrícula (*Snap to Grid*), Deshacer (*Undo*), Rehacer (*Redo*) e impresión/exportación a PDF.
- **Trazado de Cableado por Colores**:
  - Rutas polilínea diferenciadas por color: **Fase** (Rojo), **Neutro** (Azul), **Tierra** (Verde), **Retorno** (Amarillo) y **Adicional** (Violeta).
  - Cálculo geométrico a escala considerando tramos horizontales, subidas/bajadas verticales según altura de instalación y margen porcentual de desperdicio.
- **Cómputo Métrico de Materiales y Presupuesto**:
  - Conteo real de símbolos desde el plano y generación automática de cajas rectangulares/octogonales.
  - Agrupación de conductores por color, sección ($mm^2$) y circuito aplicando la **regla comercial de rollos de 100 metros** (`Math.ceil(metros / 100)`).
  - Inclusión de materiales complementarios manuales, edición de precios unitarios, cálculo de mano de obra, advertencias técnicas normativas y exportación a PDF.
- **Persistencia Local Permanente**:
  - Almacenamiento estructurado en el navegador mediante **IndexedDB** con **Dexie.js**, con datos iniciales precargados para demostración inmediata.

---

## Stack Tecnológico

- **Framework**: Angular (Standalone Components, Signals/Control Flow `@if`/`@for`, Reactive Forms, Router con parámetros dinámicos)
- **Lenguaje**: TypeScript
- **Estilos e Iconografía**: Bootstrap 5 + Bootstrap Icons
- **Base de Datos Local**: IndexedDB mediante Dexie.js
- **Motor Gráfico 2D**: SVG dinámico nativo en Angular

---

## Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/TU-USUARIO/sistema-electrico-cad.git](https://github.com/TU-USUARIO/sistema-electrico-cad.git)
   cd sistema-electrico-cad