import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesCreateMain } from './routes-create-main';

describe('RoutesCreateMain', () => {
  let component: RoutesCreateMain;
  let fixture: ComponentFixture<RoutesCreateMain>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesCreateMain],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesCreateMain);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
