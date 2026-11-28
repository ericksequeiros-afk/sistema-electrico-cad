import { TestBed } from '@angular/core/testing';
import { CalculoMaterial } from './calculo-material';

describe('CalculoMaterial', () => {
  let service: CalculoMaterial;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CalculoMaterial);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
