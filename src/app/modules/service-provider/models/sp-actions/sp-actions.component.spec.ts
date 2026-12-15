import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpActionsComponent } from './sp-actions.component';

describe('SpActionsComponent', () => {
  let component: SpActionsComponent;
  let fixture: ComponentFixture<SpActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SpActionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
