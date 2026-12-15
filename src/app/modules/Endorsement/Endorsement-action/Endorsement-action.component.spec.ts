import { ComponentFixture, TestBed } from '@angular/core/testing'
import { EndorsementActionComponent } from './Endorsement-action.component'

describe('EndorsementActionComponent', () => {
  let component: EndorsementActionComponent
  let fixture: ComponentFixture<EndorsementActionComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EndorsementActionComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(EndorsementActionComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
