import { Router } from "express";
import {
  getCheckUsernameAndEmailController,
  postRegisterUserController,
  getLoginController,
} from "./authentication.controller";

const router = Router();

router.post("/register", postRegisterUserController);
router.get("/checkavailability", getCheckUsernameAndEmailController);
router.post("/login", getLoginController);

export default router;
