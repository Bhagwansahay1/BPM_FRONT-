import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPospComponent } from './add-posp.component';

describe('AddPospComponent', () => {
  let component: AddPospComponent;
  let fixture: ComponentFixture<AddPospComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddPospComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddPospComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
