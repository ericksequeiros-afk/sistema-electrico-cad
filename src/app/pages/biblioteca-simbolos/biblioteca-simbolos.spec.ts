import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BibliotecaSimbolos } from './biblioteca-simbolos';

describe('BibliotecaSimbolos', () => {
  let component: BibliotecaSimbolos;
  let fixture: ComponentFixture<BibliotecaSimbolos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BibliotecaSimbolos],
    }).compileComponents();

    fixture = TestBed.createComponent(BibliotecaSimbolos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
