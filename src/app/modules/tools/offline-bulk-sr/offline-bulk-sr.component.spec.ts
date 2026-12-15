import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfflineBulkSrComponent } from './offline-bulk-sr.component';

describe('OfflineBulkSrComponent', () => {
  let component: OfflineBulkSrComponent;
  let fixture: ComponentFixture<OfflineBulkSrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OfflineBulkSrComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OfflineBulkSrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
