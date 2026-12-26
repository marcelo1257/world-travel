import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileMap } from './profile-map';

describe('ProfileMap', () => {
  let component: ProfileMap;
  let fixture: ComponentFixture<ProfileMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileMap],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileMap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
