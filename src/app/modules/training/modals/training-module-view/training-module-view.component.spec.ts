import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainingModuleViewComponent } from './training-module-view.component';

describe('TrainingModuleViewComponent', () => {
  let component: TrainingModuleViewComponent;
  let fixture: ComponentFixture<TrainingModuleViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TrainingModuleViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrainingModuleViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
