import { Request, Response } from "express";
import { findUser, registerUser, authLogin } from "./authentication.service";
import session from "express-session";

export async function postRegisterUserController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const userInfo = req.body;

    await registerUser(userInfo);

    res.status(201).json({
      code: "USER_REGISTED_SUCCESS",
      message: "User registered",
    });
  } catch (error: any) {
    if (error.code === "23505") {
      if (error.constraint === "users_username_key") {
        res.status(409).json({
          code: "USERNAME_ALREADY_EXISTS",
          message: "Username already exists",
          detail: error.detail,
        });
        return;
      }
      if (error.constraint === "users_email_key") {
        res.status(409).json({
          code: "EMAIL_ALREADY_EXISTS",
          message: "Email already exists",
          detail: error.detail,
        });
        return;
      }

      res.status(500).json({
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      });
    } else {
      res.status(500).json({
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      });
    }
  }
}

export async function getCheckUsernameAndEmailController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const field = Object.keys(req.query)[0];
    const value = req.query[field]!.toString();

    const result = await findUser(field, value);

    res.status(201).json({ exists: result.rows[0].exists });
  } catch (error) {
    res.status(500).json(error);
  }
}

export async function getLoginController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const checkAuthLogin = await authLogin(req.body);

    if (!checkAuthLogin.auth || !checkAuthLogin.user) {
      res.status(401).json({
        code: "INVALID_CREDENTIALS",
        message: "Wrong username or password",
      });
      return;
    }

    req.session.regenerate((err) => {
      if (err) {
        res.status(401).json({
          code: "SESSION_ERROR",
          message: "Error creating session",
        });
        return;
      }

      req.session.userId = checkAuthLogin.user;

      req.session.save((err) => {
        if (err) {
          res.status(401).json({
            code: "SESSION_ERROR",
            message:
              "Error saving session, try to login again or contact an administrator",
          });
          console.log("Error saving session");
          return;
        }
      });
      res.status(201).json({
        code: "LOGIN_SUCCES",
        message: "Login successful",
      });
    });
  } catch (error) {
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  }
}

export async function isAuthenticatedController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.session.userId) {
      res.status(401).json({
        code: "UNAUTHENTICATED",
        message: "User not logged in",
      });
      return;
    }
    res.status(200).json({
      code: "AUTHENTICATED",
      message: "User authenticated",
    });
  } catch (error) {
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  }
}

export async function logoutController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    req.session.destroy((error) => {
      if (error) {
        console.log("Logout error: ", error);
        res.status(500).json({
          code: "LOGOUT_ERROR",
          message: "Could not terminate session",
        });
        return;
      }
    });

    res.clearCookie("connect.sid");

    res.status(200).json({
      code: "LOGOUT_SUCCESS",
      message: "Logout successful",
    });
  } catch (error) {
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  }
}
