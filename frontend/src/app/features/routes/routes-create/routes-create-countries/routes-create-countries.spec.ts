import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesCreateCountries } from './routes-create-countries';

describe('RoutesCreateCountries', () => {
  let component: RoutesCreateCountries;
  let fixture: ComponentFixture<RoutesCreateCountries>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesCreateCountries],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesCreateCountries);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
