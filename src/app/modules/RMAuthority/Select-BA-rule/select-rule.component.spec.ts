import { ComponentFixture, TestBed } from '@angular/core/testing'

import { SelectRule } from './select-rule.component'

describe('SelectRule', () => {
  let component: SelectRule
  let fixture: ComponentFixture<SelectRule>
  SelectRule
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectRule]
    }).compileComponents()

    fixture = TestBed.createComponent(SelectRule)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
