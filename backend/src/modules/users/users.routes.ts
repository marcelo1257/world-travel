import { Router } from "express";
import { usersInfoController } from "./users.controller";
import { isSessionValidController } from "../authentication/authentication.controller";

const router = Router();

router.get("/info", isSessionValidController, usersInfoController);

export default router;
