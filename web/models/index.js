// web/models/index.js
import sequelize from "../db/sequelize.js";
import Service from "./Service.js";
import Availability from "./Availability.js";
import Slot from "./Slot.js";
import User from "./User.js";
import Booking from "./Booking.js";
import OfficeTiming from "./Officetiming.js";
import Store from "./Store.js";

// ================= Associations ================= //

// 🔹 Service ↔ Availability
// One Service can have many Availabilities (different dates/times).
// Each Availability belongs to exactly one Service.
Availability.belongsTo(Service, { foreignKey: "serviceId" });
Service.hasMany(Availability, { foreignKey: "serviceId", as: "availabilities" });

// 🔹 Availability ↔ Slot
// One Availability can have many Slots (time intervals).
// Each Slot belongs to exactly one Availability.
Slot.belongsTo(Availability, { foreignKey: "availabilityId" });
Availability.hasMany(Slot, { foreignKey: "availabilityId", as: "slots" });


// 🔹 Store ↔ Service
// One Store can have many Servies.
// Each Service belongs to exactly one Store.
Store.hasMany(Service, { foreignKey: "storeId", as: "services" });
Service.belongsTo(Store, { foreignKey: "storeId", as: "store" });

// 🔹 User ↔ Booking
// One User can make many Bookings.
// Each Booking belongs to exactly one User.
Booking.belongsTo(User, { foreignKey: "userId" });
User.hasMany(Booking, { foreignKey: "userId" });

// 🔹 Service ↔ Booking
// One Service can have many Bookings (from different users).
// Each Booking belongs to exactly one Service.
Booking.belongsTo(Service, { foreignKey: "serviceId" });
Service.hasMany(Booking, { foreignKey: "serviceId" });

// 🔹 Availability ↔ Booking
// One Availability can be linked to many Bookings.
// Each Booking is tied to exactly one Availability.
Booking.belongsTo(Availability, { foreignKey: "availabilityId" });
Availability.hasMany(Booking, { foreignKey: "availabilityId" });

// 🔹 Slot ↔ Booking
// One Slot can be booked many times (or restricted to once depending on logic).
// Each Booking belongs to exactly one Slot.
Booking.belongsTo(Slot, { foreignKey: "slotId" });
Slot.hasMany(Booking, { foreignKey: "slotId" });

// 🔹 Store ↔ OfficeTiming
// One Store can have many Office Timings (Mon-Fri schedule, etc).
// Each OfficeTiming belongs to exactly one Store.
Store.hasMany(OfficeTiming, { foreignKey: "storeId", as: "officeTimings" });
OfficeTiming.belongsTo(Store, { foreignKey: "storeId" });

// ================================================= //

// Export
const db = {
  sequelize,
  Service,
  Availability,
  Slot,
  User,
  Booking,
  OfficeTiming,
  Store,
};

export default db;
export { sequelize, Service, Availability, Slot, User, Booking, OfficeTiming, Store };
