import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegionalOfficeAddComponent } from './regional-office-add.component';

describe('RegionalOfficeAddComponent', () => {
  let component: RegionalOfficeAddComponent;
  let fixture: ComponentFixture<RegionalOfficeAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RegionalOfficeAddComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegionalOfficeAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
