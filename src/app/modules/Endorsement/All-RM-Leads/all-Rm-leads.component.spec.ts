import { ComponentFixture, TestBed } from '@angular/core/testing'

import { AllRmLeadsComponent } from './all-Rm-leads.component'

describe('AllRmLeadsComponent', () => {
  let component: AllRmLeadsComponent
  let fixture: ComponentFixture<AllRmLeadsComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AllRmLeadsComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(AllRmLeadsComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
