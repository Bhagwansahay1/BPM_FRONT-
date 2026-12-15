import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegionalOfficeListComponent } from './regional-office-list.component';

describe('RegionalOfficeListComponent', () => {
  let component: RegionalOfficeListComponent;
  let fixture: ComponentFixture<RegionalOfficeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RegionalOfficeListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegionalOfficeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
