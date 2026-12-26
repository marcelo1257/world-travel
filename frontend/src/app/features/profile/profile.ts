import { Component, inject } from '@angular/core';
import { ProfileDashboard } from './profile-dashboard/profile-dashboard';
import { ProfileMap } from './profile-map/profile-map';
import { ProfileStats } from './profile-stats/profile-stats';

@Component({
  selector: 'app-profile',
  imports: [ProfileDashboard, ProfileMap, ProfileStats],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {}
