import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosUpdateRmMappingComponent } from './pos-update-rm-mapping.component';

describe('PosUpdateRmMappingComponent', () => {
  let component: PosUpdateRmMappingComponent;
  let fixture: ComponentFixture<PosUpdateRmMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosUpdateRmMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosUpdateRmMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
