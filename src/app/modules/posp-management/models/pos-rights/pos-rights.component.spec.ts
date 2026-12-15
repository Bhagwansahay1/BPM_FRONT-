import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosRightsComponent } from './pos-rights.component';

describe('PosRightsComponent', () => {
  let component: PosRightsComponent;
  let fixture: ComponentFixture<PosRightsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosRightsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosRightsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
