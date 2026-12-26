import { Request, Response } from "express";
import { findUser } from "./users.service";

export async function usersInfoController(req: Request, res: Response) {
  try {
    const result = await findUser("id", req.session.userId!.toString());
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  }
}
