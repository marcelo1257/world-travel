import { Router } from "express";
import { getCitiesController } from "./cities.controller";
import { isSessionValidController } from "../authentication/authentication.controller";

const router = Router();

router.get("/available", isSessionValidController, getCitiesController);

export default router;
