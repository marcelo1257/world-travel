import { Request, Response } from "express";
import { existsCities, getCities, loadCities } from "./cities.service";

let importAllowed = true;

export async function getCitiesController(req: Request, res: Response) {
  try {
    const countryID = Number(req.query.countryID);

    const isCitiesLoaded = await existsCities(countryID);

    if (!isCitiesLoaded.rows[0].exists) {
      if (importAllowed) {
        importAllowed = false;

        await loadCities(countryID);

        importAllowed = true;
      }
    }

    const cities = await getCities(countryID);

    return res.status(200).json(cities.rows);
  } catch (error) {
    importAllowed = true;
    throw error;
  }
}
