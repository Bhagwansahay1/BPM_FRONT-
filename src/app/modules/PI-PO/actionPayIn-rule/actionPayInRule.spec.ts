import { ComponentFixture, TestBed } from '@angular/core/testing'
import { PayInActionComponent } from './actionPayInRule'

describe('PayInActionComponent', () => {
  let component: PayInActionComponent
  let fixture: ComponentFixture<PayInActionComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PayInActionComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(PayInActionComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
