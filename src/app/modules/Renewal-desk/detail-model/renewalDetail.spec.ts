import { ComponentFixture, TestBed } from '@angular/core/testing'
import { RenewalDetailModelComponenet } from './renewalDetail'

describe('RenewalDetailModelComponenet', () => {
  let component: RenewalDetailModelComponenet
  let fixture: ComponentFixture<RenewalDetailModelComponenet>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RenewalDetailModelComponenet]
    }).compileComponents()

    fixture = TestBed.createComponent(RenewalDetailModelComponenet)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
