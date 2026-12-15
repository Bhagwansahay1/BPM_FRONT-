import { ComponentFixture, TestBed } from '@angular/core/testing'
import { RenewalActionComponent } from './renewalAction'

describe('RenewalActionComponent', () => {
  let component: RenewalActionComponent
  let fixture: ComponentFixture<RenewalActionComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RenewalActionComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(RenewalActionComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
