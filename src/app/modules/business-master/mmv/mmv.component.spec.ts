import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MmvComponent } from './mmv.component';

describe('MmvComponent', () => {
  let component: MmvComponent;
  let fixture: ComponentFixture<MmvComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MmvComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MmvComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
