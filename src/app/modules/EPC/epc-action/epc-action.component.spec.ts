import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EpcActionComponent } from './epc-action.component'

describe('EpcActionComponent', () => {
  let component: EpcActionComponent
  let fixture: ComponentFixture<EpcActionComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpcActionComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EpcActionComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
