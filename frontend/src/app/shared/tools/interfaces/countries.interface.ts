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
  region?: string;
  limit?: number;
  mostPopular: boolean;
}
