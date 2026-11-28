import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  menuItems = [
    { ruta: '/inicio', icono: 'bi-speedometer2', texto: 'Inicio' },
    { ruta: '/proyectos', icono: 'bi-folder2-open', texto: 'Proyectos eléctricos' },
    { ruta: '/proyectos/nuevo', icono: 'bi-plus-square-dotted', texto: 'Crear nuevo plano' },
    { ruta: '/historial', icono: 'bi-clock-history', texto: 'Historial de proyectos' },
    { ruta: '/simbolos', icono: 'bi-lightning-charge', texto: 'Biblioteca de símbolos' },
    { ruta: '/calculo-material', icono: 'bi-calculator', texto: 'Cálculo de material' },
    { ruta: '/materiales', icono: 'bi-box-seam', texto: 'Materiales y accesorios' },
    { ruta: '/configuracion', icono: 'bi-sliders', texto: 'Configuración' }
  ];
}