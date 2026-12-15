import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainingModuleReportComponent } from './training-module-report.component';

describe('TrainingModuleReportComponent', () => {
  let component: TrainingModuleReportComponent;
  let fixture: ComponentFixture<TrainingModuleReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TrainingModuleReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrainingModuleReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
