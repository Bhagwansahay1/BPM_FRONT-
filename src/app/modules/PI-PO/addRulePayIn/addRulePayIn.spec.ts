import { ComponentFixture, TestBed } from '@angular/core/testing'
import { AddPayInRuleComponent } from './addRulePayIn'

describe('AddPayInRuleComponent', () => {
  let component: AddPayInRuleComponent
  let fixture: ComponentFixture<AddPayInRuleComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddPayInRuleComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(AddPayInRuleComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
