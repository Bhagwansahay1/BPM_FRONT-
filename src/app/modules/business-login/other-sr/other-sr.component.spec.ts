import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OtherSrComponent } from './other-sr.component';

describe('OtherSrComponent', () => {
  let component: OtherSrComponent;
  let fixture: ComponentFixture<OtherSrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OtherSrComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OtherSrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
