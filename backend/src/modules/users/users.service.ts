import pool from "../../config/database";

export async function findUser(field: string, value: string) {
  const queryStart = `
        SELECT username, email, avatar_url, bio
        FROM users
        WHERE
        `;
  const queryEnd = `= $1`;

  return await pool.query(queryStart + " " + field + " " + queryEnd, [value]);
}

export async function bioUpdateService(userId: string, text: string) {
  const query = `
  UPDATE users SET bio = $2
  WHERE id = $1
  `;

  return await pool.query(query, [userId, text]);
}
