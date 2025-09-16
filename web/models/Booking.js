// models/Booking.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const Booking = sequelize.define(
  "Booking",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },        // FK -> users
    serviceId: { type: DataTypes.INTEGER, allowNull: false },     // FK -> services
    availabilityId: { type: DataTypes.INTEGER, allowNull: false },// FK -> availabilities
    slotId: { type: DataTypes.INTEGER, allowNull: false },        // FK -> slots
    bookingDate: { type: DataTypes.DATEONLY, allowNull: false },  // Actual date chosen by the user
    status: { type: DataTypes.STRING, defaultValue: "pending" },  // pending / confirmed / cancelled
  },
  {
    tableName: "bookings",
    timestamps: true,
  }
);

export default Booking;
