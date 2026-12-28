import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesCreateSaving } from './routes-create-saving';

describe('RoutesCreateSaving', () => {
  let component: RoutesCreateSaving;
  let fixture: ComponentFixture<RoutesCreateSaving>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesCreateSaving],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesCreateSaving);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
