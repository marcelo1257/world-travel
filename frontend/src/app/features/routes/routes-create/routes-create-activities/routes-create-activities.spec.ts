import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesCreateActivities } from './routes-create-activities';

describe('RoutesCreateActivities', () => {
  let component: RoutesCreateActivities;
  let fixture: ComponentFixture<RoutesCreateActivities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesCreateActivities],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesCreateActivities);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
