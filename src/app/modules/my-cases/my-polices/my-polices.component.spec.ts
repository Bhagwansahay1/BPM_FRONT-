import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyPolicesComponent } from './my-polices.component';

describe('MyPolicesComponent', () => {
  let component: MyPolicesComponent;
  let fixture: ComponentFixture<MyPolicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MyPolicesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyPolicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
