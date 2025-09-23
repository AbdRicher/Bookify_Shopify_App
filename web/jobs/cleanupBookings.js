
import cron from "node-cron";
import { Op } from "sequelize";
import db from "../models/index.js";
const { Booking } = db;

// Run every day at 2 AM (server time)
cron.schedule("0 2 * * *", async () => {
  try {
    console.log("Running daily booking cleanup...");

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 1); // 24 hours ago

    const result = await Booking.destroy({
      where: {
        status: "pending_payment",
        createdAt: { [Op.lt]: cutoff }
      }
    });

    console.log(`Deleted ${result} stale bookings`);
  } catch (err) {
    console.error("Booking cleanup failed:", err);
  }
});






