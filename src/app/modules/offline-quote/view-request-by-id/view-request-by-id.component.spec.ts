import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewRequestByIdComponent } from './view-request-by-id.component';

describe('ViewRequestByIdComponent', () => {
  let component: ViewRequestByIdComponent;
  let fixture: ComponentFixture<ViewRequestByIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewRequestByIdComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewRequestByIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
