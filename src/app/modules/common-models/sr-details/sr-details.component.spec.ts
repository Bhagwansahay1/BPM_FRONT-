import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrDetailsComponent } from './sr-details.component';

describe('SrDetailsComponent', () => {
  let component: SrDetailsComponent;
  let fixture: ComponentFixture<SrDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SrDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SrDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
