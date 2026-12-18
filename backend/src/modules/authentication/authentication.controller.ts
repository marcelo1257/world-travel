import { Request, Response } from "express";
import { findUser, registerUser, authLogin } from "./authentication.service";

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

    if (checkAuthLogin === true) {
      res.status(201).json({
        code: "LOGIN_SUCCES",
        message: "Loged in",
      });
      return;
    } else if (checkAuthLogin === false) {
      res.status(409).json({
        code: "PASSWORD_INCORRECT",
        message: "Wrong password",
      });
      return;
    } else {
      res.status(409).json({
        code: "USERNAME_NOT_EXISTS",
        message: "Username doesn't exists",
      });
      return;
    }
  } catch (error) {
    res.status(500).json(error);
  }
}
