// models/User.js
import { DataTypes } from "sequelize";
import sequelize from "../db/sequelize.js";

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    age: { type: DataTypes.INTEGER, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING, allowNull: false },
    gender: {
      type: DataTypes.STRING,
      allowNull: true, // or 'male', 'female', etc.
    },
    address: { type: DataTypes.STRING, allowNull: false },
  
  },
  {
    tableName: "users",
    timestamps: true,
  }
);

export default User;
