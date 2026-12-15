import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PosDocumentsComponent } from './pos-documents.component';

describe('PosDocumentsComponent', () => {
  let component: PosDocumentsComponent;
  let fixture: ComponentFixture<PosDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PosDocumentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PosDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
