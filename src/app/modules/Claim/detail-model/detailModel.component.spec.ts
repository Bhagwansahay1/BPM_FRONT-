import { ComponentFixture, TestBed } from '@angular/core/testing'
import { ClaimDetailModelComponenet } from './detailModel.component'

describe('ClaimDetailModelComponenet', () => {
  let component: ClaimDetailModelComponenet
  let fixture: ComponentFixture<ClaimDetailModelComponenet>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClaimDetailModelComponenet]
    }).compileComponents()

    fixture = TestBed.createComponent(ClaimDetailModelComponenet)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
