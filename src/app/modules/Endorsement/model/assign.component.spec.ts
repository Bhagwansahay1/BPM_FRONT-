import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignOpsComponent } from './assign.component';

describe('AssignOpsComponent', () => {
  let component: AssignOpsComponent;
  let fixture: ComponentFixture<AssignOpsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignOpsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignOpsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
