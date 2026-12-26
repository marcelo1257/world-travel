import { Request, Response } from "express";
import { bioUpdateService, findUser } from "./users.service";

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

export async function usersBioUpdateController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await bioUpdateService(req.session.userId!.toString(), req.body.bio);

    res.status(200).json({
      code: "BIO_UPDATE",
      message: "Bio update sucessful",
    });
  } catch (error) {
    res.status(500).json({
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    });
  }
}
