import pool from "../config/database";
import { CountryAPI, imageDataFromAPI } from "./interfaces";

type status = "loading" | "sucess";

export async function runDatabase(): Promise<void> {
  await initializeDatabase();

  const needCountries = await needCountriesImport();

  if (needCountries) {
    console.log("Import needed");
    await importCountries();
    await needImageBackground();
    console.log("Background Images Load");
  } else {
    console.log("No country import needed");
    await needImageBackground();
    console.log("Background Images Load");
  }

  console.log("Initialization finish");
}

async function initializeDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      create_at TIMESTAMP,
      username VARCHAR(50) UNIQUE,
      password VARCHAR(150) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      avatar_url TEXT,
      bio VARCHAR(250)
    );
    
    CREATE TABLE IF NOT EXISTS countries (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        alpha2code TEXT NOT NULL,
        continent VARCHAR(50) NOT NULL,
        capital VARCHAR(150),
        lat DOUBLE PRECISION,
        lon DOUBLE PRECISION
    );

    CREATE TABLE IF NOT EXISTS countries_likes (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

        CONSTRAINT unique_country_user UNIQUE (country_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS countries_images (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      image_id INTEGER UNIQUE NOT NULL ,
      image_url TEXT NOT NULL,
      image_description TEXT,
      image_license TEXT,
      image_license_url TEXT,
      image_author TEXT
    );

    CREATE TABLE IF NOT EXISTS cities (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      lat DOUBLE PRECISION,
      lon DOUBLE PRECISION,

      CONSTRAINT unique_city UNIQUE (country_id, name)
    );

    CREATE TABLE IF NOT EXISTS cities_likes (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      cities_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

      CONSTRAINT unique_cities_user UNIQUE (cities_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS routes (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      title VARCHAR(50) UNIQUE,
      number_days INTEGER NOT NULL,
      tips VARCHAR(250),
      description VARCHAR(250),
      creator_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      create_at TIMESTAMP NOT NULL
    );

    CREATE TABLE IF NOT EXISTS routes_likes (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

      CONSTRAINT unique_routes_user UNIQUE (routes_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS routes_countries (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      country_id INTEGER NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      display_order INTEGER NOT NULL,
      description VARCHAR(250),
      tips VARCHAR(250)
    );

    CREATE TABLE IF NOT EXISTS routes_countries_days (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_countries_id INTEGER NOT NULL REFERENCES routes_countries(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS routes_cities (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_countries_id INTEGER NOT NULL REFERENCES routes_countries(id) ON DELETE CASCADE,
      cities_id INTEGER NOT NULL REFERENCES cities(id),
      display_order INTEGER NOT NULL,
      description VARCHAR(250),
      tips VARCHAR(250),

      CONSTRAINT unique_route_cities_order UNIQUE (routes_countries_id, cities_id, display_order)
    );

    CREATE TABLE IF NOT EXISTS routes_cities_days (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_cities_id INTEGER NOT NULL REFERENCES routes_cities(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      cities_id INTEGER NOT NULL REFERENCES cities(id),
      title VARCHAR(50) NOT NULL,
      lat DOUBLE PRECISION,
      lon DOUBLE PRECISION,

      CONSTRAINT unique_cities_activitie UNIQUE (cities_id, title)
    );

    CREATE TABLE IF NOT EXISTS activities_likes (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      activities_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

      CONSTRAINT unique_activities_user UNIQUE (activities_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS routes_activities (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      route_city_id INTEGER NOT NULL REFERENCES routes_cities(id) ON DELETE CASCADE,
      activity_id INTEGER REFERENCES activities(id) ON DELETE SET NULL,
      price NUMERIC(10, 2),
      start_time TIME,
      end_time TIME,
      display_order INTEGER NOT NULL,
      description TEXT,
      tips TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT check_activity_price CHECK (price >= 0),
      CONSTRAINT check_activity_order CHECK (display_order > 0)
    );

    CREATE TABLE IF NOT EXISTS routes_activities_days (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      routes_activities_id INTEGER NOT NULL REFERENCES routes_activities(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL
    );
    `);
  console.log("Database initialized successfully.");
}

async function needCountriesImport(): Promise<boolean> {
  try {
    const result = await pool.query(`
        SELECT EXISTS (
            SELECT 1 FROM countries
        ) AS exists;
    `);
    return !result.rows[0].exists;
  } catch (error) {
    console.log("Connection failed to check countries: ", error);
    throw error;
  }
}

async function importCountries(): Promise<void> {
  try {
    const countriesURL = process.env.COUNTRIES_API_URL;

    if (!countriesURL) {
      return console.log("No API URL specified to get countries");
    }

    const response = await fetch(countriesURL);

    if (!response.ok) {
      throw new Error(`Countries API error: ${response.status}`);
    }

    const countries: CountryAPI[] = await response.json();

    const values = countries.flatMap((country) => [
      country.iso2,
      country.CapitalLabel,
      country.continent,
      country.country,
      country.lat,
      country.lon,
    ]);

    const placeholders = countries
      .map((_, index) => {
        const position = index * 6;

        return `(
          $${position + 1},
          $${position + 2},
          $${position + 3},
          $${position + 4},
          $${position + 5},
          $${position + 6}
        )`;
      })
      .join(",");

    const query = `
      INSERT INTO countries (
      alpha2code,
      capital,
      continent,
      name,
      lat,
      lon
      ) VALUES ${placeholders}
    `;

    await pool.query(query, values);
    console.log("Countries imported with sucess");
  } catch (error) {
    console.log("Failed to get countries: ", error);
    throw error;
  }
}

async function needImageBackground() {
  const countriesToImportBackground = await pool.query(
    `SELECT
          c.id AS country_id,
          COUNT(ci.id) AS total_images
      FROM countries c
      LEFT JOIN countries_images ci
          ON ci.country_id = c.id
      GROUP BY c.id
      HAVING COUNT(ci.id) = 0`,
  );

  const _countriesToImportBackground = countriesToImportBackground.rows;

  if (countriesToImportBackground.rows.length === 0) {
    return console.log("No background images required");
  } else {
    let _countriesPlaceholders = [];
    console.log(
      "Need countries background images: " +
        countriesToImportBackground.rows.length,
    );

    for (const country of _countriesToImportBackground) {
      _countriesPlaceholders.push(country.country_id);
    }
    await importBackgroundImages(_countriesPlaceholders);
  }
}

async function importBackgroundImages(_countriesPlaceholders: any) {
  try {
    const countriesPlaceholders = _countriesPlaceholders.toString();

    const selectQuery = `SELECT DISTINCT id, name, capital FROM countries WHERE id IN (${countriesPlaceholders})`;

    const countriesList = await pool.query(selectQuery);

    const _countriesList = countriesList.rows;

    for (const country of _countriesList) {
      const countryId = country.id;
      const countryName = country.name ?? "";
      const countryCapital = country.capital ?? "";

      const searchParamCountry = `${countryName} ${countryCapital}`;

      const apiUrl = new URL("https://commons.wikimedia.org/w/api.php");

      apiUrl.searchParams.set("action", "query");
      apiUrl.searchParams.set("generator", "search");
      apiUrl.searchParams.set("gsrsearch", searchParamCountry);
      apiUrl.searchParams.set("gsrnamespace", "6");
      apiUrl.searchParams.set("gsrlimit", "5");
      apiUrl.searchParams.set("prop", "imageinfo");
      apiUrl.searchParams.set("iiprop", "url");
      apiUrl.searchParams.set("iiurlwidth", "1200");
      apiUrl.searchParams.set("format", "json");
      apiUrl.searchParams.set("iiprop", "url|extmetadata");

      const response = await fetch(apiUrl, {
        headers: {
          "User-Agent":
            "WorldTravel/1.0 (https://github.com/marcelo1257/world-travel)",
        },
      });

      if (!response.ok) {
        throw new Error(`Wikimedia API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.query?.pages) {
        // console.log("No images found:", searchParamCountry);
        continue;
      }

      const _data = Object.values(data.query.pages) as imageDataFromAPI[];
      // console.log("TestAPI(): " + JSON.stringify(data, null, 2));

      const _importData = _data.map((image) => {
        const imageinfo = image.imageinfo?.[0];
        if (!imageinfo) {
          return;
        } else {
          const extmetadata = image.imageinfo[0].extmetadata;

          return {
            image_id: Number(image.pageid),
            image_url: imageinfo.url,
            image_description: extmetadata.ImageDescription?.value,
            image_license: extmetadata.LicenseShortName?.value,
            image_license_url: extmetadata.LicenseUrl?.value,
            image_author: extmetadata.Artist?.value,
          };
        }
      });
      // console.log(_importData);

      const values = _importData.flatMap((image) => [
        countryId,
        image!.image_id,
        image!.image_url,
        image?.image_description,
        image?.image_license,
        image?.image_license_url,
        image?.image_author,
      ]);
      // console.log("Values: " + values);

      const placeholders = _importData
        .map((_, index) => {
          const position = index * 7;

          return `(
            $${position + 1},
            $${position + 2},
            $${position + 3},
            $${position + 4},
            $${position + 5},
            $${position + 6},
            $${position + 7}
          )`;
        })
        .join(",");
      // console.log(placeholders);

      const query = `
        INSERT INTO countries_images (
        country_id,
        image_id,
        image_url,
        image_description,
        image_license,
        image_license_url,
        image_author
        ) VALUES ${placeholders}
        ON CONFLICT (image_id) DO NOTHING;
      `;
      await pool.query(query, values);
    }

    const imageFailsCount = await pool.query(`
      SELECT COUNT(*) AS count
      FROM public.countries c
      LEFT JOIN public.countries_images ci
          ON ci.country_id = c.id
      WHERE ci.country_id IS NULL
        OR ci.image_url IS NULL;
    `);

    const _imageFailsCount = imageFailsCount.rows[0].count;
    console.log("Countries without images: " + _imageFailsCount);
  } catch (error) {
    console.error("Error calling Wikimedia API:", error);
  }
}
