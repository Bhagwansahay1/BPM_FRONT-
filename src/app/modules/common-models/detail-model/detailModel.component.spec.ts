import { ComponentFixture, TestBed } from '@angular/core/testing'
import { DetailModelComponenet } from './detailModel.component'

describe('DetailModelComponenet', () => {
  let component: DetailModelComponenet
  let fixture: ComponentFixture<DetailModelComponenet>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetailModelComponenet]
    }).compileComponents()

    fixture = TestBed.createComponent(DetailModelComponenet)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
