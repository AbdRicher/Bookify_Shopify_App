// models/Booking.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";


// Old Bookings
// const Booking = sequelize.define(
//   "Booking",
//   {
//     id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
//     userId: { type: DataTypes.INTEGER, allowNull: false },        // FK -> users
//     serviceId: { type: DataTypes.INTEGER, allowNull: false },     // FK -> services
//     availabilityId: { type: DataTypes.INTEGER, allowNull: false },// FK -> availabilities
//     slotId: { type: DataTypes.INTEGER, allowNull: false },        // FK -> slots
//     bookingDate: { type: DataTypes.DATEONLY, allowNull: false },  // Actual date chosen by the user
//     status: { type: DataTypes.STRING, defaultValue: "pending" },  // pending / confirmed / cancelled
//   },
//   {
//     tableName: "bookings",
//     timestamps: true,
//   }
// );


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
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },   // Service price (copied at booking time)

    status: { 
      type: DataTypes.ENUM("pending", "pending_payment", "confirmed", "cancelled", "expired"),
      defaultValue: "pending"
    },
  },
  {
    tableName: "bookings",
    timestamps: true,
  }
);

export default Booking;
