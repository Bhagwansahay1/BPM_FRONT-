import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExamScreenComponent } from './exam-screen.component';

describe('ExamScreenComponent', () => {
  let component: ExamScreenComponent;
  let fixture: ComponentFixture<ExamScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExamScreenComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExamScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
