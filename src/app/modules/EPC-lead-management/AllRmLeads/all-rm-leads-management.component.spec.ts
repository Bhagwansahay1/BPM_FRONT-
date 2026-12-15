import { ComponentFixture, TestBed } from '@angular/core/testing'

import { AllRmLeadsManagementComponent } from './all-rm-leads-management.component'

describe('AllRmLeadsManagementComponent', () => {
  let component: AllRmLeadsManagementComponent
  let fixture: ComponentFixture<AllRmLeadsManagementComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AllRmLeadsManagementComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(AllRmLeadsManagementComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
