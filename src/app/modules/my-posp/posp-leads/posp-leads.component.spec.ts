import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PospLeadsComponent } from './posp-leads.component';

describe('PospLeadsComponent', () => {
  let component: PospLeadsComponent;
  let fixture: ComponentFixture<PospLeadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PospLeadsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PospLeadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
