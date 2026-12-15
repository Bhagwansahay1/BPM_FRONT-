import { ComponentFixture, TestBed } from '@angular/core/testing'

import { RMAuthorityComponent } from './RMAuth-rule.component'

describe('RMAuthorityComponent', () => {
  let component: RMAuthorityComponent
  let fixture: ComponentFixture<RMAuthorityComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RMAuthorityComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(RMAuthorityComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
