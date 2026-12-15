import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfflineActionComponent } from './offline-action.component';

describe('OfflineActionComponent', () => {
  let component: OfflineActionComponent;
  let fixture: ComponentFixture<OfflineActionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OfflineActionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OfflineActionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
