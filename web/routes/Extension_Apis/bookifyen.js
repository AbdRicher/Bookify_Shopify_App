import express from "express";
import {
  Service,
  Availability,
  Slot,
  Booking,
  User,
  Store,
} from "../../models/index.js";
import shopify from "../../shopify.js";
import { getOfflineSessionByShop } from "../../helperfunctions/gettingaccesstoken.js";

const router = express.Router();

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
      advancePayment: service.advancePayment,
      advancePaymentPrice: service.advancePaymentPrice || 0,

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

    

    let shopname = res.req.headers.origin
    // console.log("response:",res)
    // console.log("request:",req)

    shopname = shopname.replace("https://", "")
    // console.log("Store name from headers:", shopname);

    // 1) find store
    const store = await Store.findOne({ where: { storeName: shopname } });
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }
    const storeId = store.id;
    const storekaname = store.storeName
    // console.log("Store ID:", storeId);
    // console.log("Store name from DB:", storekaname);

    // 2) fetch services for this store
    let services = await Service.findAll({
      where: { storeid:storeId },
      attributes: [
        "id",
        "name",
        "description",
        "price",
        "advancePayment",
        "advancePaymentPrice",
        "status",
      ],
      order: [["name", "ASC"]],
      raw: true,
    });

    services = services.filter(s => s.status === 'active');

 
    return res.json(services);
  } catch (err) {
    console.log("Failed to fetch service names:", err);
    return res.status(500).json({ message: "Failed to fetch service names" });
  }
});

router.post("/booking", async (req, res) => {
  try {
    // console.log("Booking request body:", req.body);

    let {
      firstName,
      lastName,
      age,
      email,
      phone,
      service_id,
      day,
      date,
      slot_start,
      slot_end,
      gender,
      address,
      servicePrice,
      serviceName,
      advancePayment,
      advancePaymentPrice,
      paymentType,
    } = req.body;

    // 🛠 Fix: map frontend "postal" → "postalCode"
    const { street, apartment, city, state, postal } = address || {};
    const postalCode = postal;

    // console.log(
      // "Services Details: ",
      // firstName,
      // lastName,
      // age,
      // email,
      // phone,
      // service_id,
      // day,
      // date,
      // slot_start,
      // slot_end,
      // gender,
      // street,
      // apartment,
      // city,
      // state,
      // postalCode,
      // servicePrice,
      // serviceName,
      // advancePayment,
      // advancePaymentPrice,
      // paymentType
    // );

    if(paymentType == null){
      paymentType = "full";
    }

    let shopname = res.req.headers.origin;
    shopname = shopname.replace("https://", "");
    // console.log("Store name from headers:", shopname);

    const store = await Store.findOne({ where: { storeName: shopname } });
    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    // basic validation
    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !service_id ||
      !day ||
      !date ||
      !slot_start ||
      !slot_end ||
      !gender ||
      !street ||
      !city ||
      !postalCode
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Combine first and last name for backward compatibility
    const name = `${firstName} ${lastName}`;

    // 1) Find availability
    const availability = await Availability.findOne({
      where: { serviceId: service_id, day },
    });
    if (!availability)
      return res
        .status(404)
        .json({ message: "Availability not found for this service/day" });

    // 2) Find slot
    const slot = await Slot.findOne({
      where: {
        availabilityId: availability.id,
        startTime: slot_start,
        endTime: slot_end,
        isAvailable: true,
      },
    });
    if (!slot)
      return res.status(404).json({ message: "Slot not available" });

    // 3) Find or create user
    let user = await User.findOne({ where: { email } });
    if (!user) {
      user = await User.create({
        firstName,
        lastName,
        name, // keep for compatibility
        age,
        email,
        phone,
        gender,
        street,
        apartment,
        city,
        state,
        postalCode,
      });
    } else {
      await user.update({
        firstName,
        lastName,
        name,
        age,
        phone,
        gender,
        street,
        apartment,
        city,
        state,
        postalCode,
      });
    }


    // 4) Create booking
    const booking = await Booking.create({
      userId: user.id,
      serviceId: service_id,
      availabilityId: availability.id,
      slotId: slot.id,
      bookingDate: date,
      shopid: store.id,
      status: "pending_payment",
      paymentType: paymentType,
    });

    if (!store || !store.productId || !store.storeName) {
      return res.status(500).json({ message: "No Shopify product linked for this store" });
    }

    // get an offline session for admin REST calls
    const session = await getOfflineSessionByShop(store.storeName);
    if (!session) return res.status(500).json({ message: "Failed to obtain Shopify session for shop" });

    // 5) Ensure product is published to the Online Store
    const product = await shopify.api.rest.Product.find({ session, id: store.productId });
    if (!product) {
      throw new Error("Shopify product not found");
    }

    // If product is draft / unpublished, publish it to the Online Store
    if (product.status === "draft" || !product.published_at) {
      product.status = "active";
      product.published_at = new Date().toISOString();
      product.published_scope = product.published_scope || "web";
      await product.save({ update: true });
      // console.log("Published product:", product.id);
    }

    // Set Payment type to advancePaymentPrice if payment type is advance
    if (advancePayment && paymentType === "advance") {
      servicePrice = advancePaymentPrice;
    }
  

    // 6) Create a NEW variant
    const variant = new shopify.api.rest.Variant({ session });
    variant.product_id = product.id;
    variant.option1 = `BOOK-${booking.id}-${Date.now()}`;
    variant.title = `${serviceName} — ${date} ${slot_start}`;
    variant.sku = `BOOK-${booking.id}`;
    variant.price = String(servicePrice ?? 0);
    variant.inventory_management = null;
    variant.inventory_quantity = 1;
    variant.requires_shipping = false;

    await variant.save({ update: true });
    // console.log("Variant created:", variant.id);

    // 7) persist variant info in booking
    booking.variantId = variant.id;
    booking.price = servicePrice;
    booking.isAdvancePayment = advancePayment;
    await booking.save();

    // 8) mark slot unavailable locally
    await slot.update({ isAvailable: false });

    // 9) build checkout URL and return it
    const checkoutUrl = `https://${session.shop}/cart/${variant.id}:1`;
    // console.log("Checkout URL:", checkoutUrl);

    return res.json({
      message: "Booking created, redirect user to checkout",
      booking,
      variantId: variant.id,
      checkoutUrl,
    });

  } catch (err) {
    console.error("Booking error:", err);
    return res.status(500).json({ message: "Failed to create booking", error: err.message });
  }
});



export default router;
