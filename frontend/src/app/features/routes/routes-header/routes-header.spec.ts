import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoutesHeader } from './routes-header';

describe('RoutesHeader', () => {
  let component: RoutesHeader;
  let fixture: ComponentFixture<RoutesHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoutesHeader],
    }).compileComponents();

    fixture = TestBed.createComponent(RoutesHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
