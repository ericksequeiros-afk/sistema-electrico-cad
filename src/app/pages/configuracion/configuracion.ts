import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlanoService } from '../../services/plano';
import { ConfiguracionElectrica } from '../../models/modelos';

@Component({
  selector: 'app-configuracion',
  imports: [FormsModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css'
})
export class Configuracion implements OnInit {
  config!: ConfiguracionElectrica;
  guardado = false;

  constructor(private planoService: PlanoService) {}

  async ngOnInit() {
    this.config = await this.planoService.obtenerConfiguracion();
  }

  async guardarConfiguracion() {
    await this.planoService.guardarConfiguracion(this.config);
    this.guardado = true;
    setTimeout(() => this.guardado = false, 3500);
  }
}