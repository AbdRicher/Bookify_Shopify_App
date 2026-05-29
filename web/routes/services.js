// web/routes/services.js
import express from "express";
import { Op } from "sequelize";

import {
  sequelize,
  Service,
  Availability,
  Slot,
  Store,
  Booking,
  User,
} from "../models/index.js";
import generateSlotsForDay from "../helperfunctions/servicesHF.js";
import shopify from "../shopify.js";
import Officetiming from "../models/Officetiming.js";
import { calculateRevenueByStatus } from "../helperfunctions/servicesHF.js";

const router = express.Router();

router.get("/", async (req, res) => {
  // console.log("/api/Services request received");
  try {
    console.log("trying to get the services with bookings");
    const session = res.locals.shopify.session;

    const client = new shopify.api.clients.Rest({ session });

    // Fetch shop details
    const response = await client.get({
      path: "shop",
    });

    // The shop object contains the primary currency
    const shopData = response.body.shop;

    const moneyFormat = shopData.money_format; // e.g. "Rs.{{amount}}"
    const currencySymbol = moneyFormat.split("{{")[0].trim();

    // console.log("Currency symbol:", currencySymbol);
    // Extract everything before the first {{

    // console.log("Shopify Store Currency:", shopData.currency);
    // console.log("Shopify Store Currency:", shopData.money_format);

    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    const shopId = session.shop;
    // console.log("Store name (shopId):", shopId);

    // 1) find or create store so the page can load before office timings exist
    const [store] = await Store.findOrCreate({
      where: { storeName: shopId },
      defaults: {
        storeName: shopId,
        productCreated: false,
      },
    });
    const storeId = store.id;
    const storename = store.storeName;
    const officeTimingsCount = await Officetiming.count({ where: { storeId } });

    const services = await Service.findAll({
      where: { storeid: storeId },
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
                  required: false,
                  attributes: [
                    "id",
                    "userId",
                    "bookingDate",
                    "status",
                    "price",
                  ],
                  include: [
                    {
                      model: User,
                      attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "phone",
                        "age",
                        "gender",
                        "street",
                        "apartment",
                        "city",
                        "state",
                        "postalCode",
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          model: Store,
          as: "store",
          attributes: ["id", "storeName", "startTime", "endTime"],
        },
        {
          model: Booking,
          required: false,
          attributes: [
            "id",
            "userId",
            "bookingDate",
            "status",
            "availabilityId",
            "slotId",
            "price",
            "createdAt"
          ],
          include: [
            {
              model: Availability,
              attributes: ["id", "day", "date", "enabled"],
            },
            {
              model: Slot,
              attributes: ["id", "startTime", "endTime", "isAvailable"],
            },
            {
              model: User,
              attributes: [
                "id",
                "firstName",
                "lastName",
                "email",
                "phone",
                "age",
                "gender",
                "street",
                "apartment",
                "city",
                "state",
                "postalCode",
              ],
            },
          ],
        },
      ],
    });

    // 🔹 helper function to format user consistently
    const formatUser = (u) => {
      if (!u) return null;
      return {
        id: u.id,
        name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "N/A",
        email: u.email || "N/A",
        phone: u.phone || "N/A",
        age: u.age || "N/A",
        gender: u.gender || "N/A",
        address:
          [u.street, u.apartment, u.city, u.state].filter(Boolean).join(", ") ||
          "N/A",
        postalCode: u.postalCode || "N/A",
      };
    };

    const formatted = {
      services: services.map((service) => {
        const allBookings = service.Bookings || [];

        const totalBookings = allBookings.length;
        const pendingBookings = allBookings.filter(
          (b) => b.status === "pending",
        ).length;
        const confirmedBookings = allBookings.filter(
          (b) => b.status === "confirmed",
        ).length;
        const cancelledBookings = allBookings.filter(
          (b) => b.status === "cancelled",
        ).length;
        const payment_pendings = allBookings.filter(
          (b) => b.status === "pending_payment",
        ).length;
        const completedBookings = allBookings.filter(
          (b) => b.status === "completed",
        ).length;

        const formatDateForFrontend = (dateStr) => {
          const date = new Date(dateStr);
          const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
          const formattedDate = date.toISOString().split("T")[0];
          return `${dayName}, ${formattedDate}`;
        };

        const selectedDates = service.availabilities
          .filter((a) => a.enabled && a.date)
          .map((a) => formatDateForFrontend(a.date))
          .sort();

        const bookedDates = [];
        const confirmedBookingDates = allBookings
          .filter(
            (b) => b.status === "confirmed" || b.status === "pending_payment",
          )
          .map((b) => b.Availability?.date)
          .filter((date) => date);

        confirmedBookingDates.forEach((date) => {
          const formattedDate = formatDateForFrontend(date);
          if (!bookedDates.includes(formattedDate)) {
            bookedDates.push(formattedDate);
          }
        });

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

          selectedDates,
          bookedDates,

          totalBookings,
          pendingBookings,
          confirmedBookings,
          cancelledBookings,
          payment_pendings,
          completedBookings,
          totalRevenue: service.totalRevenue || 0,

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
                  bookingDate: b.bookingDate,
                  status: b.status,
                  user: formatUser(b.User),
                })),
              };
            }),
          })),

          totalRevenue: calculateRevenueByStatus(allBookings),

          bookings: allBookings.map((b) => ({
            id: b.id,
            bookingDate: b.bookingDate,
            status: b.status,
            createdAt: b.createdAt,
            user: formatUser(b.User),
            availability: b.Availability
              ? {
                id: b.Availability.id,
                day: b.Availability.day,
                date: b.Availability.date,
                enabled: b.Availability.enabled,
              }
              : null,
            slot: b.Slot
              ? {
                id: b.Slot.id,
                startTime: b.Slot.startTime,
                endTime: b.Slot.endTime,
                isAvailable: b.Slot.isAvailable,
              }
              : null,
          })),
        };
      }),
      storeName: storename,
      storeid: storeId,
      storeCurrency: shopData.currency || "USD",
      storeCurrencySymbol: currencySymbol || "$",
    };

    return res.json({
      ...formatted,
      prerequisites: {
        officeTimingsConfigured: officeTimingsCount > 0,
      },
    });
  } catch (err) {
    console.log("Error fetching services with bookings:", err);
    return res
      .status(500)
      .json({ message: "Failed to fetch services with bookings" });
  }
});

// PUT /api/services/:id
router.put("/:id", shopify.validateAuthenticatedSession(), async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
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
      selectedDates = [], // e.g. ["Monday, 2025-09-29", ...]
    } = req.body;

    const session = res.locals.shopify.session;
    if (!session?.shop) {
      await t.rollback();
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }
    const shopId = session.shop;

    // 1) find store
    const store = await Store.findOne({
      where: { storeName: shopId },
      transaction: t,
    });
    if (!store) {
      await t.rollback();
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
      { transaction: t },
    );

    // 4) fetch existing availabilities with slots (no locks)
    const oldAvailabilities = await Availability.findAll({
      where: { serviceId: id },
      include: [{ model: Slot, as: "slots" }],
      transaction: t,
    });

    // 5) decide which availabilities to delete (those with zero bookings)
    const preservedAvailabilities = []; // keep these
    const toDeleteAvailIds = []; // delete these
    for (const avail of oldAvailabilities) {
      const slotIds = (avail.slots || []).map((s) => s.id);

      // build booking-count where clause (cover slot bookings, availabilityId, or service+date)
      const slotClause = slotIds.length
        ? { slotId: { [Op.in]: slotIds } }
        : { slotId: { [Op.in]: [-1] } };

      const bookingCount = await Booking.count({
        where: {
          [Op.or]: [
            slotClause,
            { availabilityId: avail.id },
            // fallback: if booking stores serviceId + bookingDate
            {
              [Op.and]: [
                { serviceId: id },
                { bookingDate: String(avail.date) },
              ],
            },
          ],
        },
        transaction: t,
      });

      if (bookingCount > 0) {
        preservedAvailabilities.push(avail);
      } else {
        toDeleteAvailIds.push(avail.id);
      }
    }

    // 6) delete slots & availabilities for those with no bookings
    if (toDeleteAvailIds.length) {
      // Delete slots first (FK depends on slots -> bookings only; bookings should be zero)
      await Slot.destroy({
        where: { availabilityId: { [Op.in]: toDeleteAvailIds } },
        transaction: t,
      });

      // Then delete availabilities
      await Availability.destroy({
        where: { id: { [Op.in]: toDeleteAvailIds } },
        transaction: t,
      });
    }

    // 7) fetch office timings (same as before)
    const officeTimings = await Officetiming.findAll({
      where: { storeId },
      transaction: t,
    });
    if (!officeTimings || officeTimings.length === 0) {
      await t.rollback();
      return res.status(404).json({ error: "Office timings not found" });
    }

    // normalize office schedule
    const officeSchedule = {};
    officeTimings.forEach((ot) => {
      if (ot.holiday) {
        officeSchedule[ot.day] = null;
      } else {
        let breaks = [];
        if (ot.hasBreak && ot.breakStart && ot.breakEnd) {
          breaks = [[ot.breakStart, ot.breakEnd]];
        }
        officeSchedule[ot.day] = {
          start: ot.officeStart,
          end: ot.officeEnd,
          breaks,
        };
      }
    });

    // 8) create availabilities & slots for selectedDates, skipping preserved dates
    const preservedDateSet = new Set(
      preservedAvailabilities.map((a) => String(a.date)),
    );
    const availabilityRows = [];
    const slotRows = [];

    if (Array.isArray(selectedDates) && selectedDates.length > 0) {
      for (const item of selectedDates) {
        // item format: "Monday, 2025-09-29"
        const parts = item.split(",").map((s) => s.trim());
        const day = parts[0];
        const date = parts[1] ?? parts[0]; // date expected as 'YYYY-MM-DD'

        // skip preserved dates that had bookings
        if (preservedDateSet.has(String(date))) continue;

        const schedule = officeSchedule[day] || null;

        // create availability
        const availability = await Availability.create(
          {
            serviceId: service.id,
            day,
            enabled: !!schedule,
            date,
          },
          { transaction: t },
        );

        // generate slots if schedule exists
        if (schedule) {
          const slots = generateSlotsForDay(date, schedule, duration);
          for (const s of slots) {
            slotRows.push({
              availabilityId: availability.id,
              shopId: storeId,
              startTime: s.start,
              endTime: s.end,
              isAvailable: true,
            });
          }
        }

        availabilityRows.push(availability);
      }

      // bulk insert slots
      if (slotRows.length) {
        await Slot.bulkCreate(slotRows, { transaction: t });
      }
    }

    // 9) commit
    await t.commit();

    // 10) fetch updated service with availabilities & slots for response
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
      preservedDates: Array.from(preservedDateSet),
      deletedAvailabilities: toDeleteAvailIds,
      availabilitiesCreated: availabilityRows.map((a) => ({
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

    // console.log(" Status received:", status, "for service ID:", id);

    // Find the service
    const service = await Service.findByPk(id);

    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }

    // Update the status
    service.status = status;
    await service.save();

    // console.log(" Status updated in DB:", service.status);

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
        selectedDates = [],
      } = req.body;

      const session = res.locals.shopify.session;
      if (!session?.shop) {
        return res
          .status(401)
          .json({ error: "Unauthorized: missing shop session" });
      }
      // const client = new shopify.api.clients.Rest({ session: res.locals.shopify.session });

      const shopname = session.shop;
      // console.log("Store name (shopId):", shopname);

      // 1) find store
      const store = await Store.findOne({ where: { storeName: shopname } });
      if (!store) {
        return res.status(404).json({ error: "Store not found" });
      }
      const storeId = store.id;

      // --- NEW RESTRICTION LOGIC START ---
      // Check if the plan is Free, and if so, count their services
      if (store.plan !== "Pro") {
        const serviceCount = await Service.count({
          where: { storeid: storeId },
        });

        if (serviceCount >= 3) {
          // Send a specific 403 response so the frontend knows to show the Upgrade Modal
          return res.status(403).json({
            error: "Plan Limit Reached",
            code: "UPGRADE_REQUIRED",
            message:
              "You have reached the limit of 3 services on the Free plan. Please upgrade to Pro to create unlimited services.",
          });
        }
      }
      // --- NEW RESTRICTION LOGIC END ---

      if (!Array.isArray(selectedDates) || selectedDates.length === 0) {
        await t.rollback();
        return res
          .status(400)
          .json({ error: "selectedDates array is required" });
      }

      // 2) fetch office timings
      const officeTimings = await Officetiming.findAll({ where: { storeId } });
      if (!officeTimings || officeTimings.length === 0) {
        await t.rollback();
        return res.status(412).json({
          error: "Office timings not found",
          message: "Please set office timings before creating services.",
        });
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
        { transaction: t },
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
          { transaction: t },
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
  },
);

router.post("/booking/confirm", async (req, res) => {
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
      { where: { id: bookingId, serviceId } },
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

router.post("/booking/reject", async (req, res) => {
  try {
    const { serviceId, bookingId } = req.body;

    if (!serviceId || !bookingId) {
      return res.status(400).json({
        success: false,
        message: "Missing serviceId or bookingId",
      });
    }

    // Find the booking with slot
    const booking = await Booking.findOne({
      where: { id: bookingId, serviceId },
      include: [
        {
          model: Slot,
          attributes: ["id", "isAvailable"],
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // If booking has a slot, mark it as available
    if (booking.Slot) {
      await Slot.update(
        { isAvailable: true },
        { where: { id: booking.Slot.id } },
      );
    }

    // Delete the booking
    await Booking.destroy({ where: { id: bookingId, serviceId } });

    return res.status(200).json({
      success: true,
      message:
        "Booking rejected, slot released, and booking deleted successfully",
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

router.post("/booking/complete", async (req, res) => {
  try {
    const { serviceId, bookingId } = req.body;

    if (!serviceId || !bookingId) {
      return res.status(400).json({
        success: false,
        message: "Missing serviceId or bookingId",
      });
    }

    const [updatedCount] = await Booking.update(
      { status: "completed" },
      { where: { id: bookingId, serviceId } },
    );

    if (updatedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already updated",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking Comeplete successfully",
      bookingId,
      serviceId,
    });
  } catch (error) {
    console.error("Error Comeplete booking:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while Comeplete the booking",
    });
  }
});

export default router;
