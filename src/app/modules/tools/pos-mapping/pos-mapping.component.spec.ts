import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosMappingComponent } from './pos-mapping.component';

describe('PosMappingComponent', () => {
  let component: PosMappingComponent;
  let fixture: ComponentFixture<PosMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
