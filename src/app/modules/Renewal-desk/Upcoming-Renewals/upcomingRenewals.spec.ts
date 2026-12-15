import { ComponentFixture, TestBed } from '@angular/core/testing'
import { UpcomingRenewalComponent } from './upcomingRenewals'

describe('UpcomingRenewalComponent', () => {
  let component: UpcomingRenewalComponent
  let fixture: ComponentFixture<UpcomingRenewalComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpcomingRenewalComponent]
    }).compileComponents()

    fixture = TestBed.createComponent(UpcomingRenewalComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
