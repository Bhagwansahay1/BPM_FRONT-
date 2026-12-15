import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ClaimNewCaseComponent } from './new-case.component'




describe('ClaimNewCaseComponent', () => {
  let component: ClaimNewCaseComponent
  let fixture: ComponentFixture<ClaimNewCaseComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClaimNewCaseComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(ClaimNewCaseComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
