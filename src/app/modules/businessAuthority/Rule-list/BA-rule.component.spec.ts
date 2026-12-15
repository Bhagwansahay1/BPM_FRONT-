import { ComponentFixture, TestBed } from '@angular/core/testing'

import { BusinessAuthorityList } from './BA-rule.component'

describe('BusinessAuthorityComponent', () => {
  let component: BusinessAuthorityList
  let fixture: ComponentFixture<BusinessAuthorityList>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BusinessAuthorityList]
    }).compileComponents()

    fixture = TestBed.createComponent(BusinessAuthorityList)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
