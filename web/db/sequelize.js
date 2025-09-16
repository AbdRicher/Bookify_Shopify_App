import { Sequelize } from "sequelize";

const sequelize = new Sequelize("bookify", "postgres", "admin", {
  host: "localhost",
  dialect: "postgres",
});

export default sequelize;