import { Injectable } from '@angular/core';
import { CalculoGuardado } from '../models/modelos';

@Injectable({
  providedIn: 'root'
})
export class PresupuestoService {
  recalcularTotales(calculo: CalculoGuardado): CalculoGuardado {
    let totalMat = 0;
    for (const m of calculo.materiales) {
      m.subtotal = Number((m.cantidad * m.precioUnitario).toFixed(2));
      totalMat += m.subtotal;
    }

    calculo.totalAccesorios = calculo.materiales.reduce((acc, m) => acc + Number(m.cantidad), 0);
    calculo.totalGeneral = Number((totalMat + Number(calculo.manoDeObra || 0)).toFixed(2));
    return calculo;
  }
}