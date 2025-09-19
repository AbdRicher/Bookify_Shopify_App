
import express from "express";
import {Service, Availability, Slot , Booking, User } from "../../models/index.js";


const router  = express.Router();

const daysOfWeek = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];
/**
 * ✅ GET Service by ID with Availability + Slots
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findOne({
      where: { id },
      include: [
        {
          model: Availability,
          as: "availabilities",
          include: [{ model: Slot, as: "slots" }],
        },
        // {
        //   model: Store,
        //   as: "store",
        //   attributes: ["id", "storeName", "startTime", "endTime"],
        // },
      ],
    });

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    // 🔹 Format just like your `/` API
    const formatted = {
      id: service.id,
      name: service.name,
      description: service.description,
      duration: service.duration,
      price: parseFloat(service.price),
      paymentType: service.paymentType,
      depositPercentage: service.depositPercentage || null,
      maxParticipants: service.maxParticipants,
      allowOverbooking: service.allowOverbooking,
      status: service.status,
      totalBookings: service.totalBookings || 0,
      totalRevenue: service.totalRevenue || 0,
      pendingBookings: service.pendingBookings || 0,
      confirmedBookings: service.confirmedBookings || 0,

      // 🔹 store info
      // store: service.store
      //   ? {
      //       id: service.store.id,
      //       name: service.store.storeName,
      //       startTime: service.store.startTime,
      //       endTime: service.store.endTime,
      //     }
      //   : null,

      // 🔹 availability & slots
      availability: service.availabilities.map((a) => ({
        id: a.id,
        day: a.day,
        date: a.date,
        enabled: a.enabled,
        slots: a.slots.map((s) => ({
          id: s.id,
          start: s.startTime,
          end: s.endTime,
          isAvailable: s.isAvailable,
          shopId: s.shopId,
        })),
      })),
    };

    return res.json(formatted);
  } catch (err) {
    console.error("Failed to fetch service by id:", err);
    return res.status(500).json({ message: "Failed to fetch service" });
  }
});




router.post("/names", async (req, res) => {
  try {
    console.log("Getting names from the /names")
    const services = await Service.findAll({
      attributes: ["id", "name","description","price","advancePayment","advancePaymentPrice"],
      order: [["name", "ASC"]],
      raw: true,
    });

    console.log("Services details ",services);
    return res.json(services);
  } catch (err) {
    console.log("Failed to fetch service names:", err);
    return res.status(500).json({ message: "Failed to fetch service names" });
  }
});

/**
 * GET /services/name-list
 * Response: ["Service A", "Service B", ...]
 */

// router.post("/booking",(req,res)=>{
// try{

//     let data = req.body;
//     console.log("user + slot all data : ",data)

//     res.json({message:"Ok Data recived"})
// }
// catch(e){
//     console.log(e);
//     return res.status(500).json({ message: "Failed to save the data " });
// }

// })

// routes/bookifyen.js (or wherever your router is)




function normalizeTime(t) {
  if (!t) return t;
  // "HH:MM" -> "HH:MM:00", "HH:MM:SS" stays as-is
  if (/^\d{2}:\d{2}$/.test(t)) return t + ":00";
  return t;
}


/**
 * ✅ POST Booking
 */
router.post("/booking", async (req, res) => {
  try {

    const { name, age, email, phone, service_id, day, date, slot_start, slot_end } = req.body;
   
    // Validate required fields
    if (!name || !email || !phone || !service_id || !day || !date || !slot_start || !slot_end) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // 1️⃣ Find service availability for that day
    const availability = await Availability.findOne({
      where: { serviceId: service_id, day },
    });
    if (!availability) {
      return res.status(404).json({ message: "Availability not found for this service/day" });
    }

    // 2️⃣ Find matching slot
    const slot = await Slot.findOne({
      where: {
        availabilityId: availability.id,
        startTime: slot_start,
        endTime: slot_end,
        isAvailable: true,
      },
    });
    if (!slot) {
      return res.status(404).json({ message: "Slot not available" });
    }

    // 3️⃣ Find or create user
    let user = await User.findOne({ where: { email } });
    if (!user) {
      user = await User.create({ name, age, email, phone });
    }

    // 4️⃣ Create booking
    const booking = await Booking.create({
      userId: user.id,
      serviceId: service_id,
      availabilityId: availability.id,
      slotId: slot.id,
      bookingDate: date,
      status: "pending",
    });

    // 5️⃣ Update slot to unavailable
    await slot.update({ isAvailable: false });

    return res.json({ message: "Booking Pending you will be notified", booking });
  } catch (err) {
    console.error("Booking error:", err);
    return res.status(500).json({ message: "Failed to create booking" });
  }
});



// router.post("/booking", async (req, res) => {
//   const {
//     name,
//     age,
//     email,
//     phone,
//     service_id,
//     day,
//     slot_start,
//     slot_end
//   } = req.body;

//   console.log("This is the Booking Information : ",req.body)
//   // Basic validation
//   if (!service_id || !day || !slot_start || !slot_end) {
//     return res.status(400).json({ message: "service_id, day, slot_start and slot_end are required" });
//   }
//   if (!name || !email || !phone) {
//     return res.status(400).json({ message: "name, email and phone are required" });
//   }

//   const startTime = normalizeTime(slot_start);
//   const endTime = normalizeTime(slot_end);

//   const tx = await sequelize.transaction();
//   try {
//     // 1) find availability for this service + day
//     const availability = await Availability.findOne({
//       where: { serviceId: service_id, day },
//       transaction: tx
//     });

//     if (!availability) {
//       await tx.rollback();
//       return res.status(404).json({ message: "Availability not found for this service/day" });
//     }

//     // 2) find or create user (dedupe by email)
//     const [user, createdUser] = await User.findOrCreate({
//       where: { email },
//       defaults: { name, age, phone, email },
//       transaction: tx
//     });

//     // 3) find the slot by availabilityId + startTime + endTime
//     const slot = await Slot.findOne({
//       where: {
//         availabilityId: availability.id,
//         startTime: startTime,
//         endTime: endTime
//       },
//       transaction: tx
//     });

//     if (!slot) {
//       await tx.rollback();
//       return res.status(404).json({ message: "Slot not found for this availability/time" });
//     }

//     if (!slot.isAvailable) {
//       await tx.rollback();
//       return res.status(409).json({ message: "Slot already booked / not available" });
//     }

//     // 4) atomically mark slot unavailable (prevent race)
//     const [updatedCount] = await Slot.update(
//       { isAvailable: false },
//       {
//         where: { id: slot.id, isAvailable: true },
//         transaction: tx
//       }
//     );

//     if (updatedCount !== 1) {
//       await tx.rollback();
//       return res.status(409).json({ message: "Slot just became unavailable" });
//     }

//     // 5) create booking record (recommended)
//     let bookingRecord = null;
//     if (typeof Booking !== "undefined") {
//       bookingRecord = await Booking.create({
//         userId: user.id,
//         serviceId: service_id,
//         availabilityId: availability.id,
//         slotId: slot.id,
//         day,
//         startTime,
//         endTime,
//         status: "confirmed",
//         // snapshot useful user info for future lookups
//         name,
//         email,
//         phone,
//         age
//       }, { transaction: tx });
//     }

//     await tx.commit();

//     return res.json({
//       message: "Booking confirmed",
//       user: { id: user.id, email: user.email, created: createdUser },
//       booking: bookingRecord ? { id: bookingRecord.id } : null,
//       slotId: slot.id
//     });
//   } catch (err) {
//     console.error("Booking error:", err);
//     try { await tx.rollback(); } catch (e) { /* ignore rollback error */ }
//     return res.status(500).json({ message: "Failed to confirm booking", error: err.message });
//   }
// });



export default router;