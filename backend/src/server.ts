import cors from "cors";

import express from "express";
import { runDatabase } from "./database/init";
import countriesRoutes from "./modules/countries/countries.routes";
import countryCardRoutes from "./modules/country-card/country-card.routes";
import authenticationRoutes from "./modules/authentication/authentication.routes";
import usersRoutes from "./modules/users/users.routes";
// import activitiesRoutes from "./modules/activities/activities.routes";
// import routesRoutes from "./modules/routes/routes.routes";
// import perfilRoutes from "./modules/perfil/perfil.routes";

import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pool from "./config/database";

const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
  pool,
  createTableIfMissing: true,
  pruneSessionInterval: 60 * 60,
});

const app = express();

const PORT = 3000;

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
  }),
);

app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      maxAge: 30 * 60 * 1000,
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    },
  }),
);

app.use("/auth", authenticationRoutes);

app.use("/api/countries", countriesRoutes);

app.use("/api/countrycard", countryCardRoutes);

app.use("/users", usersRoutes);

// app.use("/api/activities", activitiesRoutes);

// app.use("/api/routes", routesRoutes);

// app.use("/api/perfil", perfilRoutes);

async function startServer(): Promise<void> {
  try {
    await runDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}
startServer();
