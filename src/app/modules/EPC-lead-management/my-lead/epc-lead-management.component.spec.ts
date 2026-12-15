import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EpcLeadManagementComponent } from './epc-lead-management.component'

describe('EpcLeadManagementComponent', () => {
  let component: EpcLeadManagementComponent
  let fixture: ComponentFixture<EpcLeadManagementComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpcLeadManagementComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EpcLeadManagementComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
