import { Country } from '../../../countries/countries.model';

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

export interface RouteCity {
  cityId: number;
  cityName: string;
  cityDescription: string;
  cityTips: string;
  cityOrder: number;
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
