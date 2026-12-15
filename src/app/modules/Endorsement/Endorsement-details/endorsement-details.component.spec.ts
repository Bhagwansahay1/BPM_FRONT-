import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EndorsementDetailComponent } from './endorsement-details.component'

describe('EndorsementDetailComponent', () => {
  let component: EndorsementDetailComponent
  let fixture: ComponentFixture<EndorsementDetailComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EndorsementDetailComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EndorsementDetailComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
