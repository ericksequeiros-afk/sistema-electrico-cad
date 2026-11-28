import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProyectoService } from '../../services/proyecto';
import { EstadoProyecto } from '../../models/modelos';

@Component({
  selector: 'app-proyecto-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './proyecto-form.html',
  styleUrl: './proyecto-form.css'
})
export class ProyectoForm implements OnInit {
  form: FormGroup;
  estados: EstadoProyecto[] = ['En diseño', 'En proceso', 'Calculado', 'Finalizado', 'Cancelado'];
  guardando = false;

  constructor(
    private fb: FormBuilder,
    private proyectoService: ProyectoService,
    private router: Router
  ) {
    // Se inicializa inmediatamente para renderizado instantáneo
    this.form = this.fb.group({
      codigo: ['PRJ-2026-002', [Validators.required, Validators.minLength(4)]],
      nombre: ['', [Validators.required, Validators.minLength(4)]],
      propietario: ['', [Validators.required, Validators.minLength(3)]],
      direccion: ['', [Validators.required, Validators.minLength(5)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      cantidadAmbientes: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
      superficieAproximada: [45, [Validators.required, Validators.min(4), Validators.max(5000)]],
      estado: ['En diseño', Validators.required]
    });
  }

  async ngOnInit() {
    const codigoAuto = await this.proyectoService.generarSiguienteCodigo();
    this.form.patchValue({ codigo: codigoAuto });
  }

  campoInvalido(campo: string): boolean {
    const ctrl = this.form.get(campo);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  async guardarProyecto() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando = true;
    const nuevoId = await this.proyectoService.crear({
      ...this.form.value,
      fechaCreacion: new Date().toISOString(),
      cantidadAccesorios: 0,
      totalEstimado: 0
    });

    this.router.navigate(['/proyectos', nuevoId, 'editor']);
  }
}