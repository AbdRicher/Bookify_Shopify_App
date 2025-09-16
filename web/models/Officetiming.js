// web/models/OfficeTiming.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const OfficeTiming = sequelize.define(
  "OfficeTiming",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    storeId: { type: DataTypes.INTEGER, allowNull: false }, // link to Store
    day: { type: DataTypes.STRING, allowNull: false },      // e.g. "Monday"
    holiday: { type: DataTypes.BOOLEAN, defaultValue: false },
    hasBreak: { type: DataTypes.BOOLEAN, defaultValue: false },
    officeStart: { type: DataTypes.TIME, allowNull: true },
    officeEnd: { type: DataTypes.TIME, allowNull: true },
    breakStart: { type: DataTypes.TIME, allowNull: true },
    breakEnd: { type: DataTypes.TIME, allowNull: true },
  },
  {
    tableName: "office_timings",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["storeId", "day"], // one record per store per day
      },
    ],
  }
);

export default OfficeTiming;
