import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MaterialesAdmin } from './materiales-admin';

describe('MaterialesAdmin', () => {
  let component: MaterialesAdmin;
  let fixture: ComponentFixture<MaterialesAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaterialesAdmin],
    }).compileComponents();

    fixture = TestBed.createComponent(MaterialesAdmin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
