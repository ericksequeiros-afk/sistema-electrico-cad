import { TestBed } from '@angular/core/testing';
import { Cableado } from './cableado';

describe('Cableado', () => {
  let service: Cableado;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Cableado);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
