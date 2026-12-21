import pool from "../../config/database";
import { UserInfoLogin, UserInfoRegister } from "../../database/interfaces";
import bcrypt from "bcrypt";

const hashingRounds = 12;

export async function registerUser(userInfo: UserInfoRegister) {
  try {
    const hash = await bcrypt.hash(userInfo.password, hashingRounds);

    const query = `
    INSERT INTO users (
    create_at, username, password, email
    ) VALUES ($1, $2, $3, $4)
    `;

    const timestamp = new Date().toISOString();
    const values = [timestamp, userInfo.username, hash, userInfo.email];

    return await pool.query(query, values);
  } catch (error) {
    throw error;
  }
}

export async function findUser(field: string, value: string) {
  const queryStart = `SELECT EXISTS(
        SELECT 1
        FROM users
        WHERE
        `;
  const queryEnd = `= $1
        ) AS exists`;

  return await pool.query(queryStart + " " + field + " " + queryEnd, [value]);
}

export async function authLogin(loginInfo: UserInfoLogin) {
  const searchUserInfo = `SELECT id, password
        FROM users
        WHERE username = $1`;

  const hashResult = await pool.query(searchUserInfo, [loginInfo.username]);

  if (hashResult.rows.length === 0) {
    return { auth: false };
  }

  const passwordConfirmed = await bcrypt.compare(
    loginInfo.password,
    hashResult.rows[0].password,
  );

  if (passwordConfirmed === true) {
    return { user: hashResult.rows[0].id, auth: true };
  } else {
    return { auth: false };
  }
}
