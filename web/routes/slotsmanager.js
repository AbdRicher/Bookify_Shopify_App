import express from "express";
import Store from "../models/Store.js";
const router = express.Router();
import shopify from "../shopify.js";
import Officetiming from "../models/Officetiming.js";

// helper: generate slots for one day
function generateSlotsForDay(date, schedule, slotDuration = 60) {
  if (!schedule) return [];

  const slots = [];
  const start = new Date(`${date}T${schedule.start}`);
  const end = new Date(`${date}T${schedule.end}`);

  // Normalize breaks into Date objects
  const breaks = (schedule.breaks || []).map(([bStart, bEnd]) => [
    new Date(`${date}T${bStart}`),
    new Date(`${date}T${bEnd}`),
  ]);

  let current = new Date(start);

  while (current < end) {
    const next = new Date(current.getTime() + slotDuration * 60000);

    if (next > end) break;

    // check overlap with breaks
    const inBreak = breaks.some(([bStart, bEnd]) => {
      return (
        (current >= bStart && current < bEnd) ||
        (next > bStart && next <= bEnd) ||
        (current <= bStart && next >= bEnd)
      );
    });

    if (!inBreak) {
      slots.push({
        start: current.toTimeString().slice(0, 5),
        end: next.toTimeString().slice(0, 5),
      });
    }

    current = next;
  }

  return slots;
}


router.post("/", shopify.validateAuthenticatedSession(), async (req, res) => {
  try {
    const session = res.locals.shopify.session;

    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    // console.log("this api/slotmanager called")

    const storename = session.shop;
    const dates = req.body.dates;

    // console.log("Dates received:", dates);
    // console.log("Store name is:", storename);

    const store = await Store.findOne({ where: { storeName: storename } });
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    const storeId = store.id;
    if (!Array.isArray(dates) || dates.length === 0) {
      return res.status(400).json({ error: "dates array is required" });
    }

    const officeTimings = await Officetiming.findAll({ where: { storeId } });
    if (!officeTimings || officeTimings.length === 0) {
      return res.status(404).json({ error: "Office timings not found" });
    }

    // make officeSchedule
    const officeSchedule = {};
officeTimings.forEach((t) => {
  if (t.holiday) {
    officeSchedule[t.day] = null;
  } else {
    // normalize breaks into [[start,end]] format
    let breaks = [];
    if (t.hasBreak && t.breakStart && t.breakEnd) {
      breaks = [[t.breakStart, t.breakEnd]];
    }

    officeSchedule[t.day] = {
      start: t.officeStart,
      end: t.officeEnd,
      breaks, // always array of arrays [[bStart, bEnd]]
    };
  }
});

    // for (const [day, data] of Object.entries(officeSchedule)) {
      // if (data) {
        // console.log(
          // `${day}: start=${data.start}, end=${data.end}, breaks=${JSON.stringify(
            // data.breaks
          // )}`
        // );
      // } else {
        // console.log(`${day}: Holiday`);
      // }
    // }

    // generate slots for each date
    const results = dates.map((item) => {
      const [day, date] = item.split(",").map((s) => s.trim());
      const schedule = officeSchedule[day] || null;

      return {
        date,
        day,
        slots: generateSlotsForDay(date, schedule, 60),
      };
    });

    // console.log("Generated slots per day:");
    results.forEach((r) => {
      // console.log(`${r.day} (${r.date}):`, r.slots);
    });

    res.json({ success: true, data: results });
  } catch (err) {
    console.error("Error generating slots:", err);
    res
      .status(500)
      .json({ error: "Internal server error", details: err.message });
  }
});

export default router;
