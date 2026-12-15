import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRtoComponent } from './add-rto.component';

describe('AddRtoComponent', () => {
  let component: AddRtoComponent;
  let fixture: ComponentFixture<AddRtoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddRtoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddRtoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
