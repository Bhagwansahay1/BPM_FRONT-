import { ComponentFixture, TestBed } from '@angular/core/testing'

import { RMAuthorityList } from './RM-rule.component'

describe('RMAuthorityComponent', () => {
  let component: RMAuthorityList
  let fixture: ComponentFixture<RMAuthorityList>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RMAuthorityList]
    }).compileComponents()

    fixture = TestBed.createComponent(RMAuthorityList)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
