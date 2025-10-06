import { ComponentFixture, TestBed } from '@angular/core/testing';

import { backupComponent } from './backup.component';

describe('backupComponent', () => {
  let component: backupComponent;
  let fixture: ComponentFixture<backupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [backupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(backupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
