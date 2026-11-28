import { TestBed } from '@angular/core/testing';
import { Simbolo } from './simbolo';

describe('Simbolo', () => {
  let service: Simbolo;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Simbolo);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
