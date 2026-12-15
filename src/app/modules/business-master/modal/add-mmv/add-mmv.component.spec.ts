import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddMmvComponent } from './add-mmv.component';

describe('AddMmvComponent', () => {
  let component: AddMmvComponent;
  let fixture: ComponentFixture<AddMmvComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddMmvComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddMmvComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
