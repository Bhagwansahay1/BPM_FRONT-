import { ComponentFixture, TestBed } from '@angular/core/testing'
import { claimStatusComponent } from './claim-status.component'

describe('claimStatusComponent', () => {
  let component: claimStatusComponent
  let fixture: ComponentFixture<claimStatusComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [claimStatusComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(claimStatusComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
