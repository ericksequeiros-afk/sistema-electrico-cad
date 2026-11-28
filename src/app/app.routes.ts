import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { ProyectosLista } from './pages/proyectos-lista/proyectos-lista';
import { ProyectoForm } from './pages/proyecto-form/proyecto-form';
import { ProyectoDetalle } from './pages/proyecto-detalle/proyecto-detalle';
import { EditorPlano } from './pages/editor-plano/editor-plano';
import { Historial } from './pages/historial/historial';
import { BibliotecaSimbolos } from './pages/biblioteca-simbolos/biblioteca-simbolos';
import { CalculoMaterial } from './pages/calculo-material/calculo-material';
import { MaterialesAdmin } from './pages/materiales-admin/materiales-admin';
import { Configuracion } from './pages/configuracion/configuracion';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Inicio },
  { path: 'proyectos', component: ProyectosLista },
  { path: 'proyectos/nuevo', component: ProyectoForm },
  { path: 'proyectos/:id', component: ProyectoDetalle },
  { path: 'proyectos/:id/editor', component: EditorPlano },
  { path: 'proyectos/:id/calculo-material', component: CalculoMaterial },
  { path: 'historial', component: Historial },
  { path: 'simbolos', component: BibliotecaSimbolos },
  { path: 'calculo-material', component: CalculoMaterial },
  { path: 'materiales', component: MaterialesAdmin },
  { path: 'configuracion', component: Configuracion },
  { path: '**', redirectTo: 'inicio' }
];