// models/Store.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Store = sequelize.define(
  "Store",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    storeName: { type: DataTypes.STRING, allowNull: false, unique: true },
    plan: { type: DataTypes.STRING, allowNull: false, defaultValue: "Free" },
    startTime: { type: DataTypes.TIME, allowNull: true, defaultValue: null },
    endTime: { type: DataTypes.TIME, allowNull: true, defaultValue: null },
    productCreated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    productId: { type: DataTypes.STRING, allowNull: true }, // 🆕 to store Shopify product ID
  },
  {
    tableName: "stores",
    timestamps: true, // will give createdAt and updatedAt automatically
  },
);

export default Store;
