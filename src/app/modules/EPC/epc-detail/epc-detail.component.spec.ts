import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EpcDetailComponent } from './epc-detail.component'

describe('EpcDetailComponent', () => {
  let component: EpcDetailComponent
  let fixture: ComponentFixture<EpcDetailComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpcDetailComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EpcDetailComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
