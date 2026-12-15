import { ComponentFixture, TestBed } from '@angular/core/testing'

import { LeadActionComponent } from './lead-action.component'

describe('LeadActionComponent', () => {
  let component: LeadActionComponent
  let fixture: ComponentFixture<LeadActionComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LeadActionComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(LeadActionComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
