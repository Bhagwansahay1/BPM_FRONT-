import { ComponentFixture, TestBed } from '@angular/core/testing'

import { BusinessAuthorityDrawerComponent } from './BA-drawer.component'

describe('BusinessAuthorityComponent', () => {
  let component: BusinessAuthorityDrawerComponent 
  let fixture: ComponentFixture<BusinessAuthorityDrawerComponent >

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BusinessAuthorityDrawerComponent ]
    }).compileComponents()

    fixture = TestBed.createComponent(BusinessAuthorityDrawerComponent )
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
