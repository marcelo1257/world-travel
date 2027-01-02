export interface CountryAPI {
  country: string;
  iso2: string;
  continent: string;
  CapitalLabel: string;
  lat: Number;
  lon: Number;
}

export interface CountryInfoAPI {
  iso2: string;
  CapitalLabel: string;
  continent: string;
  country: string;
  lat: number;
  lon: number;
  population: number;
  lifeExpectancy: number;
}

export interface CityAPI {
  location: {
    type: string;
    coordinates: [number, number];
  };
  city: string;
  cityLabel: string;
  population: number;
}

export interface CityToInsert {
  name: string;
  country_id: number;
  lat: number;
  lon: number;
}

export interface imageDataFromAPI {
  pageid: number;
  title: string;
  imageinfo: {
    url: string;
    extmetadata: {
      ImageDescription?: {
        value: string;
      };
      LicenseShortName?: {
        value: string;
      };
      LicenseUrl?: {
        value: string;
      };
      Artist?: {
        value: string;
      };
    };
  }[];
}

export interface Country {
  id: number;
  name: string;
  alpha2code: string;
  continent: string;
  capital: string;
  lat: number;
  lon: number;
  likes: number;
}

export interface CountriesQueryParams {
  region?: any;
  limit?: number;
  mostPopular?: boolean;
}

export interface UserInfoRegister {
  username: string;
  password: string;
  email: string;
}

export interface UserInfoLogin {
  username: string;
  password: string;
}
