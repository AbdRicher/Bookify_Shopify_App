// web/models/Slot.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Slot = sequelize.define(
  "Slot",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    availabilityId: { type: DataTypes.INTEGER, allowNull: false },
    shopId: { type: DataTypes.STRING, allowNull: false },  // Shopify shop domain
    startTime: { type: DataTypes.TIME, allowNull: false },
    endTime: { type: DataTypes.TIME, allowNull: false },
    isAvailable: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: "slots",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["shopId", "availabilityId", "startTime", "endTime"],
      },
    ],
  }
);

export default Slot;
