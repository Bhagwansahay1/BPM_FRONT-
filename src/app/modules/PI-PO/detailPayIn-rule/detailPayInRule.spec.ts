import { ComponentFixture, TestBed } from '@angular/core/testing'
import { payInDetailModelComponenet } from './detailPayInRule'

describe('payInDetailModelComponenet', () => {
  let component: payInDetailModelComponenet
  let fixture: ComponentFixture<payInDetailModelComponenet>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [payInDetailModelComponenet]
    }).compileComponents()

    fixture = TestBed.createComponent(payInDetailModelComponenet)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
