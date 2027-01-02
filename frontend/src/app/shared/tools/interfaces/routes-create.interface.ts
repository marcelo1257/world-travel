import { City } from './city.interface';
import { Country } from './countries.interface';

export interface RouteCreate {
  route: {
    routeName: string;
    routeDescription: string;
    routeDays: number;
  };

  countries: RouteCountry[];
}

export interface RouteCountry extends Country {
  countryRouteUUID: string;
  countryDescription: string;
  countryTips: string;
  travel: string;
  travelPrice: string;
  countryOrder: number;
  countryDays: number[];
  cities: RouteCity[];
}

export interface RouteCity extends City {
  cityRouteUUID: string;
  countryRouteUUID: string;
  cityDescription: string;
  cityTips: string;
  cityOrder: number;
  travel: string;
  travelPrice: string;
  cityDays: number[];
  activities: RouteActivity[];
}

export interface RouteActivity {
  activityId: number | null;
  activityTitle: string;
  activityLat: number | null;
  activityLon: number | null;
  activityPrice: number | null;
  activityStartTime: string | null;
  activityEndTime: string | null;
  activityDescription: string;
  activityTips: string;
  activityOrder: number;
}
