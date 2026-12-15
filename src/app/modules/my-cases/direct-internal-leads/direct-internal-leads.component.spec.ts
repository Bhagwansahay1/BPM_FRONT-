import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectInternalLeadsComponent } from './direct-internal-leads.component';

describe('DirectInternalLeadsComponent', () => {
  let component: DirectInternalLeadsComponent;
  let fixture: ComponentFixture<DirectInternalLeadsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DirectInternalLeadsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DirectInternalLeadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
