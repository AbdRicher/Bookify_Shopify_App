// models/Booking.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

// New bookings models with varient and status
const Booking = sequelize.define(
  "Booking",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },        // FK -> users
    serviceId: { type: DataTypes.INTEGER, allowNull: false },     // FK -> services
    availabilityId: { type: DataTypes.INTEGER, allowNull: false },// FK -> availabilities
    slotId: { type: DataTypes.INTEGER, allowNull: false },
    shopid: { type: DataTypes.INTEGER, allowNull: false },        // FK -> slots
    bookingDate: { type: DataTypes.DATEONLY, allowNull: false },  // Actual date chosen by the user
    
    // Shopify integration
    variantId: { type: DataTypes.STRING, allowNull: true },       // Shopify variant id
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: true }, 
    shopifyOrderId: { type: DataTypes.STRING, allowNull: true },
    isAdvancePayment: { type: DataTypes.BOOLEAN, defaultValue: false },
    paymentType:{ type: DataTypes.STRING, allowNull: false },// Service price (copied at booking time)

    status: { 
      type: DataTypes.ENUM("pending", "pending_payment", "confirmed", "cancelled", "expired","completed"),
      defaultValue: "pending"
    },
  },
  {
    tableName: "bookings",
    timestamps: true,
  }
);

export default Booking;
