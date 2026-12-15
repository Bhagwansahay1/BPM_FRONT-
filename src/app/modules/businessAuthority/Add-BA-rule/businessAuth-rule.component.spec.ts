import { ComponentFixture, TestBed } from '@angular/core/testing'

import { BusinessAuthorityComponent } from './businessAuth-rule.component'

describe('BusinessAuthorityComponent', () => {
  let component: BusinessAuthorityComponent
  let fixture: ComponentFixture<BusinessAuthorityComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BusinessAuthorityComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(BusinessAuthorityComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
