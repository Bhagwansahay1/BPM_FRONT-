import { ComponentFixture, TestBed } from '@angular/core/testing'

import { EpcListComponent } from './epc-list.component'

describe('EpcListComponent', () => {
  let component: EpcListComponent
  let fixture: ComponentFixture<EpcListComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EpcListComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EpcListComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
