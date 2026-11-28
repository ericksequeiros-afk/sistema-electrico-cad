import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProyectosLista } from './proyectos-lista';

describe('ProyectosLista', () => {
  let component: ProyectosLista;
  let fixture: ComponentFixture<ProyectosLista>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProyectosLista],
    }).compileComponents();

    fixture = TestBed.createComponent(ProyectosLista);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
