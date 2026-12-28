import pool from "../../config/database";
import { CountriesQueryParams, Country } from "../../database/interfaces";

export async function getCountries(
  filters: CountriesQueryParams = {},
): Promise<Country[]> {
  try {
    let query = `
      SELECT
        c.*,
        COUNT(cl.id)::INTEGER AS likes
      FROM countries c
      LEFT JOIN countries_likes cl
        ON cl.country_id = c.id
    `;

    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (filters.region) {
      values.push(filters.region);
      conditions.push(`c.continent = $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += " GROUP BY c.id";

    if (filters.mostPopular === true) {
      query += " ORDER BY likes DESC, c.name ASC";
    } else {
      query += " ORDER BY c.name ASC";
    }

    if (filters.limit !== undefined) {
      values.push(filters.limit);
      query += ` LIMIT $${values.length}`;
    }

    const result = await pool.query<Country>(query, values);
    return result.rows;
  } catch (error) {
    console.error("Error consulting Database:", error);
    throw error;
  }
}
