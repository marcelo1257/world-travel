import { response } from "express";
import pool from "../../config/database";
import {
  CityAPI,
  CityToInsert,
  CountryInfoAPI,
} from "../../database/interfaces";

export async function loadCities(countryID: number) {
  const query = `
  SELECT name FROM countries WHERE id = $1
  `;

  const name = (await pool.query(query, [countryID])).rows[0].name;

  const COUNTRY_URL = process.env.COUNTRY_API_URL;

  const countryResponse = await fetch(COUNTRY_URL + "?country=" + name);

  if (!countryResponse.ok) {
    throw new Error(`Erro HTTP: ${!countryResponse.status}`);
  }

  const country: CountryInfoAPI = await countryResponse.json();

  const capital = country.CapitalLabel;

  const CITIES_URL = process.env.CITIES_API_URL;

  const response = await fetch(CITIES_URL + "?country=" + name);

  if (!response.ok) {
    throw new Error(`Erro HTTP: ${response.status}`);
  }

  let cities: CityAPI[] = await response.json();

  const isCapitalFind = cities.find((city) => city.city === capital);

  if (!isCapitalFind) {
    console.log("Capital not find");
    const capitalToImport = await fetch(
      CITIES_URL + "?country=" + name + "&city=" + capital,
    );

    if (!capitalToImport.ok) {
      throw new Error(`Erro HTTP: ${capitalToImport.status}`);
    }

    console.log("Await capital.json");

    const capitalJson: CityAPI[] = await capitalToImport.json();

    cities.push(capitalJson[0]);
  }

  const citiesToInsert: CityToInsert[] = cities.map((city) => {
    const name: string = city.city;
    const [lon, lat] = city.location.coordinates;

    return {
      country_id: countryID,
      name,
      lat,
      lon,
    };
  });

  const values = citiesToInsert.flatMap((city) => [
    city.country_id,
    city.name,
    city.lat,
    city.lon,
  ]);

  const placeholders = citiesToInsert
    .map((_, index: number) => {
      const position = index * 4;

      return `(
          $${position + 1},
          $${position + 2},
          $${position + 3},
          $${position + 4}
        )`;
    })
    .join(",");

  const queryInsert = `
      INSERT INTO cities (
      country_id,
      name,
      lat,
      lon
      ) VALUES ${placeholders}
      ON CONFLICT DO NOTHING
    `;

  return await pool.query(queryInsert, values);
}

export async function getCities(countryID: number) {
  const query = `
  SELECT * FROM cities 
  WHERE country_id = $1
  ORDER BY name ASC
  `;

  return await pool.query(query, [countryID]);
}

export async function existsCities(countryID: number) {
  const query = `
  SELECT EXISTS (
  SELECT 1 
  FROM cities
  WHERE country_id = $1
  ) AS EXISTS  
  `;

  return await pool.query(query, [countryID]);
}
