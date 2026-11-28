import { TestBed } from '@angular/core/testing';
import { Plano } from './plano';

describe('Plano', () => {
  let service: Plano;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Plano);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
