// web/routes/services.js
import express from "express";
import {
  sequelize,
  Service,
  Availability,
  Slot,
  Store,
  Booking
} from "../models/index.js";
import generateSlotsForDay from "../helperfunctions/servicesHF.js";
import shopify from "../shopify.js";
import Officetiming from "../models/Officetiming.js";
// import { format } from "sequelize/lib/utils";

const router = express.Router();
// GET services including availabilities and slots
// router.get("/", async (req, res) => {
//   try {
//     const services = await Service.findAll({
//       include: [
//         {
//           model: Availability,
//           as: "availabilities",
//           include: [{ model: Slot, as: "slots" }],
//         },
//         {
//           model: Store,
//           as: "store",
//           attributes: ["id", "storeName", "startTime", "endTime"],
//         },
//       ],
//     });



//     const formatted = services.map((service) => ({
//       id: service.id,
//       name: service.name,
//       description: service.description,
//       duration: service.duration,
//       price: parseFloat(service.price),
//       paymentType: service.paymentType,
//       depositPercentage: service.depositPercentage || null,
//       maxParticipants: service.maxParticipants,
//       allowOverbooking: service.allowOverbooking,
//       status: service.status,
//       totalBookings: service.totalBookings || 0,
//       totalRevenue: service.totalRevenue || 0,
//       pendingBookings: service.pendingBookings || 0,
//       confirmedBookings: service.confirmedBookings || 0,

//       // 🔹 store info
//       // store: service.Store
//       //   ? {
//       //       id: service.Store.id,
//       //       name: service.Store.storeName,
//       //       startTime: service.Store.startTime,
//       //       endTime: service.Store.endTime,
//       //     }
//       //   : null,

//       // 🔹 availability & slots
//       availability: service.availabilities.map((a) => ({
//         id: a.id,
//         day: a.day,
//         date: a.date,
//         enabled: a.enabled,
//         slots: a.slots.map((s) => ({
//           id: s.id,
//           start: s.startTime,
//           end: s.endTime,
//           isAvailable: s.isAvailable,
//           shopId: s.shopId,
//         })),
//       })),
//     }));

//     console.log(formatted);
//     formatted.map((s) => {
//       console.log(s.availability);
//     });

//     return res.json(formatted);
//   } catch (err) {
//     console.log("Error fetching services:", err);
//     return res.status(500).json({ message: "Failed to fetch services" });
//   }
// });

router.get("/", shopify.validateAuthenticatedSession(), async (req, res) => {
  try {

     const session = res.locals.shopify.session;
    // if (!session?.shop) {
    //   return res
    //     .status(401)
    //     .json({ error: "Unauthorized: missing shop session" });
    // }

    const shopId = session.shop;
    console.log("Store name (shopId):", shopId);

    // 1) find store
    const store = await Store.findOne({ where: { storeName: shopId } });
    // if (!store) {
    //   return res.status(404).json({ error: "Store not found" });
    // }
    const storeId = store.id;
    const storename  = store.storeName;


    const services = await Service.findAll({
      include: [
        {
          model: Availability,
          as: "availabilities",
          include: [
            { 
              model: Slot, 
              as: "slots",
              include: [
                {
                  model: Booking,
                  required: false, // LEFT JOIN to get slots even without bookings
                  attributes: ["id", "userId", "bookingDate", "status"]
                }
              ]
            }
          ],
        },
        {
          model: Store,
          as: "store",
          attributes: ["id", "storeName", "startTime", "endTime"],
        },
        {
          model: Booking,
          required: false, // LEFT JOIN to include services without bookings
          include: [
            {
              model: Availability,
              attributes: ["id", "day", "date", "enabled"],
            },
            {
              model: Slot,
              attributes: ["id", "startTime", "endTime", "isAvailable"],
            }
          ],
          attributes: ["id", "userId", "bookingDate", "status", "availabilityId", "slotId"]
        },
      ],
    });

  //   const formatted = {
      
  //     services:services.map((service) => {
  //     // Calculate booking statistics from the Bookings array
  //     const allBookings = service.Bookings || [];
  //     const totalBookings = allBookings.length;
  //     const pendingBookings = allBookings.filter(b => b.status === "pending").length;
  //     const confirmedBookings = allBookings.filter(b => b.status === "confirmed").length;
  //     const cancelledBookings = allBookings.filter(b => b.status === "cancelled").length;

  //     return {
  //       id: service.id,
  //       name: service.name,
  //       description: service.description,
  //       duration: service.duration,
  //       price: parseFloat(service.price),
  //       paymentType: service.paymentType,
  //       depositPercentage: service.depositPercentage || null,
  //       maxParticipants: service.maxParticipants,
  //       allowOverbooking: service.allowOverbooking,
  //       status: service.status,
  //       advancePayment: service.advancePayment,
  //       advancePaymentPrice: service.advancePaymentPrice,

        
  //       // 🔹 Booking statistics
  //       totalBookings: totalBookings,
  //       pendingBookings: pendingBookings,
  //       confirmedBookings: confirmedBookings,
  //       cancelledBookings: cancelledBookings,
  //       totalRevenue: service.totalRevenue || 0,
       
        


  //       // 🔹 Availability & slots with booking information
  //       availability: service.availabilities.map((a) => ({
  //         id: a.id,
  //         day: a.day,
  //         date: a.date,
  //         enabled: a.enabled,
  //         slots: a.slots.map((s) => {
  //           const slotBookings = s.Bookings || [];
  //           return {
  //             id: s.id,
  //             start: s.startTime,
  //             end: s.endTime,
  //             isAvailable: s.isAvailable,
  //             shopId: s.shopId,
  //             bookingsCount: slotBookings.length,
  //             bookings: slotBookings.map(b => ({
  //               id: b.id,
  //               userId: b.userId,
  //               bookingDate: b.bookingDate,
  //               status: b.status,
  //             })),
  //           };
  //         }),
  //       })),

  //       // 🔹 All bookings for this service with complete details
  //       bookings: allBookings.map(b => ({
  //         id: b.id,
  //         userId: b.userId,
  //         bookingDate: b.bookingDate,
  //         status: b.status,
  //         availability: {
  //           id: b.Availability.id,
  //           day: b.Availability.day,
  //           date: b.Availability.date,
  //           enabled: b.Availability.enabled,
  //         },
  //         slot: {
  //           id: b.Slot.id,
  //           startTime: b.Slot.startTime,
  //           endTime: b.Slot.endTime,
  //           isAvailable: b.Slot.isAvailable,
  //         },
  //       })),
  //     };
  //   }),
  //   storeName: storename,
  //   storeid : storeId
  // }
  const formatted = {
  services: services.map((service) => {
    // Calculate booking statistics from the Bookings array
    const allBookings = service.Bookings || [];
    const totalBookings = allBookings.length;
    const pendingBookings = allBookings.filter((b) => b.status === "pending").length;
    const confirmedBookings = allBookings.filter((b) => b.status === "confirmed").length;
    const cancelledBookings = allBookings.filter((b) => b.status === "cancelled").length;

    return {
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
      advancePayment: service.advancePayment,
      advancePaymentPrice: service.advancePaymentPrice,

      // Booking statistics
      totalBookings: totalBookings,
      pendingBookings: pendingBookings,
      confirmedBookings: confirmedBookings,
      cancelledBookings: cancelledBookings,
      totalRevenue: service.totalRevenue || 0,

      // Availability & slots with booking information
      availability: service.availabilities.map((a) => ({
        id: a.id,
        day: a.day,
        date: a.date,
        enabled: a.enabled,
        slots: a.slots.map((s) => {
          const slotBookings = s.Bookings || [];
          return {
            id: s.id,
            start: s.startTime,
            end: s.endTime,
            isAvailable: s.isAvailable,
            shopId: s.shopId,
            bookingsCount: slotBookings.length,
            bookings: slotBookings.map((b) => ({
              id: b.id,
              userId: b.userId,
              bookingDate: b.bookingDate,
              status: b.status,
            })),
          };
        }),
      })),

      // All bookings for this service with complete details
      bookings: allBookings.map((b) => ({
        id: b.id,
        userId: b.userId,
        bookingDate: b.bookingDate,
        status: b.status,
        availability: {
          id: b.Availability.id,
          day: b.Availability.day,
          date: b.Availability.date,
          enabled: b.Availability.enabled,
        },
        slot: {
          id: b.Slot.id,
          startTime: b.Slot.startTime,
          endTime: b.Slot.endTime,
          isAvailable: b.Slot.isAvailable,
        },
      })),
    };
  }),
  storeName: storename,
  storeid: storeId,
};

    console.log("Services with booking details:");
    formatted.services.forEach((service) => {
      console.log(`\n📋 Service: ${service.name} (ID: ${service.id})`);
      console.log(`   Total Bookings: ${service.totalBookings}`);
      console.log(`   Confirmed: ${service.confirmedBookings}, Pending: ${service.pendingBookings}`);
      
      service.bookings.forEach((booking) => {
        console.log(`   🎫 Booking ${booking.id}: ${booking.status} on ${booking.bookingDate}`);
        console.log(`      Day: ${booking.availability.day}, Slot: ${booking.slot.startTime}-${booking.slot.endTime}`);
      });
    });

    return res.json(formatted);
  } catch (err) {
    console.log("Error fetching services with bookings:", err);
    return res.status(500).json({ message: "Failed to fetch services with bookings" });
  }
});

// DELETE a service by ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // First find the service
    const service = await Service.findByPk(id, {
      include: [
        {
          model: Availability,
          as: "availabilities",
          include: [{ model: Slot, as: "slots" }],
        },
      ],
    });

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    // Delete all slots first
    for (const availability of service.availabilities) {
      await Slot.destroy({ where: { availabilityId: availability.id } });
    }

    // Delete availabilities
    await Availability.destroy({ where: { serviceId: id } });

    // Delete service
    await Service.destroy({ where: { id } });

    return res.json({ message: "Service deleted successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to delete service" });
  }
});

// routes/serviceRoutes.js
// PUT /api/services/:id
router.put("/:id", shopify.validateAuthenticatedSession(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    console.log(
      "PUT /api/services/:id payload:",
      JSON.stringify(req.body, null, 2)
    );

    const {
      name,
      description,
      duration,
      price,
      paymentType,
      depositPercentage,
      maxParticipants,
      allowOverbooking,
      status,
      selectedDates = [], // ["Tuesday, 2025-09-09", "Thursday, 2025-09-11"]
    } = req.body;

    const session = res.locals.shopify.session;
    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    const shopId = session.shop;
    console.log("Store name (shopId):", shopId);

    // 1) find store
    const store = await Store.findOne({ where: { storeName: shopId } });
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }
    const storeId = store.id;

    // 2) find service
    const service = await Service.findByPk(id, { transaction: t });
    if (!service) {
      await t.rollback();
      return res.status(404).json({ error: "Service not found" });
    }

    // 3) update service fields
    await service.update(
      {
        name,
        description,
        duration,
        price,
        paymentType,
        depositPercentage,
        maxParticipants,
        allowOverbooking,
        status,
      },
      { transaction: t }
    );

    // 4) delete old availabilities & slots (cascade safe approach)
    const oldAvailabilities = await Availability.findAll({
      where: { serviceId: id },
      transaction: t,
    });

    console.log("Old availabilities count:", oldAvailabilities.length);

    // Delete slots in bulk by availability ids (if any)
    const availIds = oldAvailabilities.map((a) => a.id);
    if (availIds.length) {
      const deletedSlots = await Slot.destroy({
        where: { availabilityId: availIds },
        transaction: t,
      });
      console.log("Deleted slots count:", deletedSlots);
    }

    // Then delete old availabilities
    if (availIds.length) {
      const deletedAvails = await Availability.destroy({
        where: { id: availIds },
        transaction: t,
      });
      console.log("Deleted availabilities count:", deletedAvails);
    }

    // 5) fetch office timings for generating new slots
    const officeTimings = await Officetiming.findAll({ where: { storeId } });
    if (!officeTimings || officeTimings.length === 0) {
      await t.rollback();
      return res.status(404).json({ error: "Office timings not found" });
    }

    // normalize office schedule
    const officeSchedule = {};
    officeTimings.forEach((t) => {
      if (t.holiday) {
        officeSchedule[t.day] = null;
      } else {
        let breaks = [];
        if (t.hasBreak && t.breakStart && t.breakEnd) {
          breaks = [[t.breakStart, t.breakEnd]];
        }
        officeSchedule[t.day] = {
          start: t.officeStart,
          end: t.officeEnd,
          breaks,
        };
      }
    });

    // 6) create new availabilities and slots from selectedDates
    const availabilityRows = [];
    const slotRows = [];

    if (Array.isArray(selectedDates) && selectedDates.length > 0) {
      for (const item of selectedDates) {
        const [day, date] = item.split(",").map((s) => s.trim());
        const schedule = officeSchedule[day] || null;

        // create Availability row
        const availability = await Availability.create(
          {
            serviceId: service.id,
            day,
            enabled: !!schedule,
            date,
          },
          { transaction: t }
        );

        // generate slots if not holiday
        if (schedule) {
          const slots = generateSlotsForDay(date, schedule, duration);
          slots.forEach((s) => {
            slotRows.push({
              availabilityId: availability.id,
              shopId: storeId,
              startTime: s.start,
              endTime: s.end,
              isAvailable: true,
            });
          });
        }
        availabilityRows.push(availability);
      }

      // 7) bulk insert slots
      if (slotRows.length) {
        await Slot.bulkCreate(slotRows, { transaction: t });
      }
    }

    await t.commit();

    // 8) fetch updated service with nested data to return
    const updatedService = await Service.findByPk(id, {
      include: [
        {
          model: Availability,
          as: "availabilities",
          include: [{ model: Slot, as: "slots" }],
        },
      ],
    });

    return res.json({
      message: "Service updated successfully",
      service: updatedService,
      availabilities: availabilityRows.map((a) => ({
        id: a.id,
        day: a.day,
        date: a.date,
      })),
      slotsCreated: slotRows.length,
    });
  } catch (error) {
    await t.rollback();
    console.error("Error updating service:", error);
    return res
      .status(500)
      .json({ error: "Failed to update service", details: error.message });
  }
});

router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params; // service ID
    const { status } = req.body; // new status

    console.log(" Status received:", status, "for service ID:", id);

    // Find the service
    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }

    // Update the status
    service.status = status;
    await service.save();

    console.log(" Status updated in DB:", service.status);

    return res.json({
      message: "Service status updated successfully",
      id: service.id,
      status: service.status,
    });
  } catch (err) {
    console.error(" Error in status route:", err);
    return res.status(500).json({ error: "Something went wrong" });
  }
});

// export default router;

router.post(
  "/makeservice",
  shopify.validateAuthenticatedSession(),
  async (req, res) => {
    const t = await sequelize.transaction();
    try {
      console.log("Data received in /makeservice:", req.body);

      const {
        name,
        description,
        duration,
        price,
        paymentType,
        depositPercentage,
        maxParticipants,
        advancePayment,
        advancePaymentPrice,
        allowOverbooking,
        status,
        selectedDates = [], // ["Tuesday, 2025-09-09", "Thursday, 2025-09-11"]
      } = req.body;

      const session = res.locals.shopify.session;
      if (!session?.shop) {
        return res
          .status(401)
          .json({ error: "Unauthorized: missing shop session" });
      }

      const shopId = session.shop;
      console.log("Store name (shopId):", shopId);

      // 1) find store
      const store = await Store.findOne({ where: { storeName: shopId } });
      if (!store) {
        return res.status(404).json({ error: "Store not found" });
      }
      const storeId = store.id;

      if (!Array.isArray(selectedDates) || selectedDates.length === 0) {
        return res
          .status(400)
          .json({ error: "selectedDates array is required" });
      }

      // 2) fetch office timings
      const officeTimings = await Officetiming.findAll({ where: { storeId } });
      if (!officeTimings || officeTimings.length === 0) {
        return res.status(404).json({ error: "Office timings not found" });
      }

      // normalize office schedule
      const officeSchedule = {};
      officeTimings.forEach((t) => {
        if (t.holiday) {
          officeSchedule[t.day] = null;
        } else {
          let breaks = [];
          if (t.hasBreak && t.breakStart && t.breakEnd) {
            breaks = [[t.breakStart, t.breakEnd]];
          }
          officeSchedule[t.day] = {
            start: t.officeStart,
            end: t.officeEnd,
            breaks,
          };
        }
      });

      // 3) create service
      const service = await Service.create(
        {
          name,
          storeid: storeId,
          description,
          duration,
          price,
          paymentType,
          depositPercentage,
          maxParticipants,
          advancePayment,
          advancePaymentPrice,
          allowOverbooking,
          status,
        },
        { transaction: t }
      );

      const availabilityRows = [];
      const slotRows = [];

      // 4) loop over selectedDates to create availability + slots
      for (const item of selectedDates) {
        const [day, date] = item.split(",").map((s) => s.trim());
        const schedule = officeSchedule[day] || null;

        // create Availability row
        const availability = await Availability.create(
          {
            serviceId: service.id,
            day,
            enabled: !!schedule,
            date,
          },
          { transaction: t }
        );

        // generate slots if not holiday
        if (schedule) {
          const slots = generateSlotsForDay(date, schedule, duration);
          slots.forEach((s) => {
            slotRows.push({
              availabilityId: availability.id,
              shopId: storeId,
              startTime: s.start,
              endTime: s.end,
              isAvailable: true,
            });
          });
        }
        availabilityRows.push(availability);
      }

      // 5) bulk insert slots
      if (slotRows.length) {
        await Slot.bulkCreate(slotRows, { transaction: t });
      }

      await t.commit();

      return res.status(201).json({
        message: "Service created successfully",
        serviceId: service.id,
        availabilities: availabilityRows.map((a) => ({
          id: a.id,
          day: a.day,
          date: a.date,
        })),
        slotsCreated: slotRows.length,
      });
    } catch (error) {
      await t.rollback();
      console.error("Error creating service:", error);
      res
        .status(500)
        .json({ error: "Internal Server Error", details: error.message });
    }
  }
);

router.post("/booking/confirm", async (req, res) => {

    // console.log("called");
    // return res.status(200).json({
    //     success: true,
    //     message: "Done",
    //   });
      
  try {
    const { serviceId, bookingId } = req.body;

    if (!serviceId || !bookingId) {
      return res.status(400).json({
        success: false,
        message: "Missing serviceId or bookingId",
      });
    }

    const [updatedCount] = await Booking.update(
      { status: "confirmed" },
      { where: { id: bookingId, serviceId } }
    );

    if (updatedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already updated",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking confirmed successfully",
      bookingId,
      serviceId,
    });
  } catch (error) {
    console.error("Error confirming booking:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while confirming the booking",
    });
  }
});

router.post("/booking/reject", async (req, res) => 
  {
  try {
    const { serviceId, bookingId } = req.body;

    if (!serviceId || !bookingId) {
      return res.status(400).json({
        success: false,
        message: "Missing serviceId or bookingId",
      });
    }

    const [updatedCount] = await Booking.update(
      { status: "rejected" },
      { where: { id: bookingId, serviceId } }
    );

    if (updatedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already updated",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      bookingId,
      serviceId,
    });
  } catch (error) {
    console.error("Error rejecting booking:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while rejecting the booking",
    });
  }
});


export default router;
