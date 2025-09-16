// web/models/Availability.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Availability = sequelize.define(
  "Availability",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    serviceId: { type: DataTypes.INTEGER, allowNull: false },
    day: { type: DataTypes.STRING, allowNull: false }, // monday, tuesday, ...
    enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },  // "2025-09-12"

    // dailyStartTime: { type: DataTypes.TIME, allowNull: true }, // "09:00"
    // dailyEndTime: { type: DataTypes.TIME, allowNull: true },   // "17:00"
  },
  {
    tableName: "availabilities",
    timestamps: true,
  }
);

export default Availability;
