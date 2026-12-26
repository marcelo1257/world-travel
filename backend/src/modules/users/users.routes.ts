import { Router } from "express";
import {
  usersBioUpdateController,
  usersInfoController,
} from "./users.controller";
import { isSessionValidController } from "../authentication/authentication.controller";

const router = Router();

router.get("/info", isSessionValidController, usersInfoController);
router.post("/bioupdate", isSessionValidController, usersBioUpdateController);

export default router;
