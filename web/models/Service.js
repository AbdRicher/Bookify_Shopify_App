// web/models/Service.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Service = sequelize.define(
  "Service",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    storeid: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    duration: { type: DataTypes.INTEGER, allowNull: false }, // minutes
    price: { type: DataTypes.FLOAT, allowNull: true },
    paymentType: { type: DataTypes.STRING, allowNull: true },
    depositPercentage: { type: DataTypes.INTEGER, allowNull: true },
    // bufferTime: { type: DataTypes.INTEGER, allowNull: true },
    maxParticipants: { type: DataTypes.INTEGER, allowNull: true },
    allowOverbooking: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: { type: DataTypes.STRING, defaultValue: "active" },
    advancePayment: { type: DataTypes.BOOLEAN, defaultValue: false },
    advancePaymentPrice: { type: DataTypes.STRING, allowNull: true },
    totalBookings: { type: DataTypes.INTEGER, defaultValue: 0 },
    totalRevenue: { type: DataTypes.FLOAT, defaultValue: 0 },
    pendingBookings: { type: DataTypes.INTEGER, defaultValue: 0 },
    confirmedBookings: { type: DataTypes.INTEGER, defaultValue: 0 },
    
  },
  {
    tableName: "services",
    timestamps: true,
  }
);

export default Service;
