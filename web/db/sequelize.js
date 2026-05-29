import { Sequelize } from "sequelize";
import "dotenv/config"; // Ensure env vars are loaded

// Check if we are running in production (e.g., on Render)
const isProduction = process.env.NODE_ENV === "production";

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: "postgres",
      logging: false,
      dialectOptions: isProduction
        ? {
            ssl: { require: true, rejectUnauthorized: false },
          }
        : {}, // No SSL for local DATABASE_URL
    })
  : new Sequelize("bookify", "postgres", "admin", {
      host: "localhost",
      dialect: "postgres",
      logging: false,
    });

export default sequelize;
