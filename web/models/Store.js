// models/Store.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Store = sequelize.define(
  "Store",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    storeName: { type: DataTypes.STRING, allowNull: false, unique: true },
    startTime: { type: DataTypes.TIME, allowNull: true, defaultValue: null },
    endTime: { type: DataTypes.TIME, allowNull: true, defaultValue: null },
  },
  {
    tableName: "stores",
    timestamps: true, // will give createdAt and updatedAt automatically
  }
);

export default Store;
