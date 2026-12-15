import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddHealthPlanComponent } from './add-health-plan.component';

describe('AddHealthPlanComponent', () => {
  let component: AddHealthPlanComponent;
  let fixture: ComponentFixture<AddHealthPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddHealthPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddHealthPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
