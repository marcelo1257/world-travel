import { Router } from "express";
import {
  getCheckUsernameAndEmailController,
  postRegisterUserController,
  getLoginController,
  isAuthenticatedController,
  logoutController,
  isSessionValidController,
} from "./authentication.controller";

const router = Router();

router.post("/register", postRegisterUserController);
router.get("/checkavailability", getCheckUsernameAndEmailController);
router.post("/login", getLoginController);
router.get("/me", isSessionValidController, isAuthenticatedController);
router.delete("/logout", logoutController);

export default router;
