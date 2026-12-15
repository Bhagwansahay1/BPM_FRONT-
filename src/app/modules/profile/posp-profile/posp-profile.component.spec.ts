import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PospProfileComponent } from './posp-profile.component';

describe('PospProfileComponent', () => {
  let component: PospProfileComponent;
  let fixture: ComponentFixture<PospProfileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PospProfileComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PospProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
