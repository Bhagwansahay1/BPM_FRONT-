import { ComponentFixture, TestBed } from '@angular/core/testing'

import { RaiseEndorsementComponent } from './raise-endorsement.component'

describe('RaiseEndorsementComponent', () => {
  let component: RaiseEndorsementComponent
  let fixture: ComponentFixture<RaiseEndorsementComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RaiseEndorsementComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(RaiseEndorsementComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
