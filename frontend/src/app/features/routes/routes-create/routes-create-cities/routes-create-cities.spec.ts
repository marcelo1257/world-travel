import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesCreateCities } from './routes-create-cities';

describe('RoutesCreateCities', () => {
  let component: RoutesCreateCities;
  let fixture: ComponentFixture<RoutesCreateCities>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesCreateCities],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesCreateCities);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
