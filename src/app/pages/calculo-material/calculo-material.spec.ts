import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalculoMaterial } from './calculo-material';

describe('CalculoMaterial', () => {
  let component: CalculoMaterial;
  let fixture: ComponentFixture<CalculoMaterial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculoMaterial],
    }).compileComponents();

    fixture = TestBed.createComponent(CalculoMaterial);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
