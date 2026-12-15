import { ComponentFixture, TestBed } from '@angular/core/testing'


import { AddNewReleaseComponent } from './addNewRelease.component'

describe('AddNewReleaseComponent', () => {
  let component: AddNewReleaseComponent
  let fixture: ComponentFixture<AddNewReleaseComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddNewReleaseComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(AddNewReleaseComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
