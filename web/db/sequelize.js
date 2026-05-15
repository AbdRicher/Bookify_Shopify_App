import { Sequelize } from "sequelize";

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: "postgres",
      logging: false,
      dialectOptions: {
        ssl: { require: true, rejectUnauthorized: false }, // needed for Render
      },
    })
  : new Sequelize("bookify", "postgres", "admin", {
      host: "localhost",
      dialect: "postgres",
      logging: false,
    });

export default sequelize;
