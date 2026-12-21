import { Router } from "express";
import {
  getCheckUsernameAndEmailController,
  postRegisterUserController,
  getLoginController,
  isAuthenticatedController,
  logoutController,
} from "./authentication.controller";

const router = Router();

router.post("/register", postRegisterUserController);
router.get("/checkavailability", getCheckUsernameAndEmailController);
router.post("/login", getLoginController);
router.get("/me", isAuthenticatedController);
router.delete("/logout", logoutController);

export default router;
