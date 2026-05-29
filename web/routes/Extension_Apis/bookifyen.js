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
    let shopname = res.req.headers.origin;
    // console.log("response:",res)
    // console.log("request:",req)

    shopname = shopname.replace("https://", "");
    // console.log("Store name from headers:", shopname);

    // 1) find store
    const store = await Store.findOne({ where: { storeName: shopname } });
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }
    const storeId = store.id;
    const storekaname = store.storeName;
    // console.log("Store ID:", storeId);
    // console.log("Store name from DB:", storekaname);

    // 2) fetch services for this store
    let services = await Service.findAll({
      where: { storeid: storeId },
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

    services = services.filter((s) => s.status === "active");

    return res.json(services);
  } catch (err) {
    console.log("Failed to fetch service names:", err);
    return res.status(500).json({ message: "Failed to fetch service names" });
  }
});

router.post("/booking", async (req, res) => {
  try {
    console.log("Received booking request with body:", req.body);
    console.log("confirming the slot");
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

    const { street, apartment, city, state, postal } = address || {};
    const postalCode = postal;
    if (paymentType == null) paymentType = "full";

    // Format Price
    let finalPrice = "0.00";
    if (advancePayment && paymentType === "advance") {
      finalPrice =
        parseFloat(advancePaymentPrice) > 0
          ? parseFloat(advancePaymentPrice).toFixed(2)
          : "0.00";
    } else {
      finalPrice =
        parseFloat(servicePrice) > 0
          ? parseFloat(servicePrice).toFixed(2)
          : "0.00";
    }

    let shopname = res.req.headers.origin || "";
    shopname = shopname.replace("https://", "");

    const store = await Store.findOne({ where: { storeName: shopname } });
    if (!store) return res.status(404).json({ message: "Store not found" });

    const session = await getOfflineSessionByShop(store.storeName);
    if (!session)
      return res
        .status(500)
        .json({ message: "Failed to obtain Shopify session" });

    // Database entries
    const availability = await Availability.findOne({
      where: { serviceId: service_id, day },
    });
    const slot = await Slot.findOne({
      where: {
        availabilityId: availability.id,
        startTime: slot_start,
        endTime: slot_end,
        isAvailable: true,
      },
    });
    if (!availability || !slot)
      return res.status(404).json({ message: "Slot not available" });

    let user = await User.findOne({ where: { email } });
    const name = `${firstName} ${lastName}`;
    if (!user) {
      user = await User.create({
        firstName,
        lastName,
        name,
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

    const booking = await Booking.create({
      userId: user.id,
      serviceId: service_id,
      availabilityId: availability.id,
      slotId: slot.id,
      bookingDate: date,
      shopid: store.id,
      status: "pending_payment",
      paymentType: paymentType,
      price: finalPrice,
      isAdvancePayment: advancePayment,
    });

    // Create the Variant via GraphQL
    const graphqlClient = new shopify.api.clients.Graphql({ session });
    const variantName = `${serviceName.substring(0, 30)} - ${slot_start} (ID:${
      booking.id
    })`;

    // Ensure we have the right Product ID format
    let formattedProductId = store.productId;
    if (!formattedProductId.includes("gid://")) {
      formattedProductId = `gid://shopify/Product/${formattedProductId}`;
    }

    // =========================================================================
    // 🧹 VARIANT CLEANUP: Remove old variants using modern Bulk Delete
    // =========================================================================
    try {
      const fetchVariantsQuery = `
        query {
          product(id: "${formattedProductId}") {
            variants(first: 100) {
              edges {
                node {
                  id
                  title
                  createdAt
                }
              }
            }
          }
        }
      `;
      const variantsRes = await graphqlClient.request(fetchVariantsQuery);
      const existingVariants = variantsRes.data?.product?.variants?.edges || [];

      const variantsToDelete = [];
      const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);

      for (const edge of existingVariants) {
        const variant = edge.node;
        const createdAt = new Date(variant.createdAt);

        // Target ONLY custom variants that are older than 15 minutes
        if (variant.title !== "Default Title" && createdAt < fifteenMinsAgo) {
          variantsToDelete.push(variant.id);
        }
      }

      if (variantsToDelete.length > 0) {
        const deleteMut = `
          mutation productVariantsBulkDelete($productId: ID!, $variantsIds: [ID!]!) {
            productVariantsBulkDelete(productId: $productId, variantsIds: $variantsIds) {
              userErrors { message }
            }
          }
        `;
        const deleteRes = await graphqlClient.request(deleteMut, {
          variables: {
            productId: formattedProductId,
            variantsIds: variantsToDelete,
          },
        });

        const deleteErrors =
          deleteRes.data?.productVariantsBulkDelete?.userErrors;
        if (deleteErrors && deleteErrors.length > 0) {
          console.log("⚠️ Bulk delete minor error:", deleteErrors[0].message);
        } else {
          console.log(
            `🧹 Successfully deleted ${variantsToDelete.length} abandoned variant(s).`,
          );
        }
      } else {
        console.log("✅ No abandoned variants to clean up right now.");
      }
    } catch (cleanupErr) {
      console.log(
        "⚠️ Cleanup encountered a non-critical error:",
        cleanupErr.message,
      );
    }
    // =========================================================================

    const variantMutation = `
      mutation productVariantsBulkCreate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
        productVariantsBulkCreate(productId: $productId, variants: $variants) {
          productVariants { id }
          userErrors { field message }
        }
      }
    `;

    const variantVariables = {
      productId: formattedProductId,
      variants: [
        {
          price: finalPrice,
          optionValues: [{ optionName: "Title", name: variantName }],
          inventoryPolicy: "CONTINUE", // Explicitly allow selling below 0
          inventoryItem: {
            tracked: true, // MUST be true for 'CONTINUE' to work reliably in checkout
            requiresShipping: false, // Ensures it's treated as a digital/service product
          },
        },
      ],
    };

    const variantResponse = await graphqlClient.request(variantMutation, {
      variables: variantVariables,
    });
    const errors = variantResponse.data?.productVariantsBulkCreate?.userErrors;
    if (errors && errors.length > 0) {
      throw new Error(`Shopify blocked variant: ${errors[0].message}`);
    }

    // Get new variant ID
    const newVariantGid =
      variantResponse.data.productVariantsBulkCreate.productVariants[0].id;
    const newVariantId = newVariantGid.replace(
      "gid://shopify/ProductVariant/",
      "",
    );

    await booking.update({ variantId: newVariantId });
    await slot.update({ isAvailable: false });

    // ==========================================
    // THE SIMPLE DELAY: Wait 4 seconds for Shopify
    // ==========================================
    await new Promise((resolve) => setTimeout(resolve, 8000));

    // Generate Cart Permalink to bypass the cart and go straight to checkout
    const checkoutUrl = `https://${session.shop}/cart/${newVariantId}:1?attributes[bookingId]=${booking.id}&return_to=/checkout`;

    return res.json({
      message: "Booking variant created",
      checkoutUrl: checkoutUrl,
    });
  } catch (err) {
    console.error("Booking error:", err);
    return res
      .status(500)
      .json({ message: "Failed to create booking", error: err.message });
  }
});
router.get("/fix-product-link", async (req, res) => {
  try {
    let shopname = res.req.headers.origin || req.query.shop;
    if (shopname) shopname = shopname.replace("https://", "");

    if (!shopname) {
      return res.status(400).json({
        message: "Please provide ?shop=yourstore.myshopify.com in the URL",
      });
    }

    const store = await Store.findOne({ where: { storeName: shopname } });
    if (!store)
      return res.status(404).json({ message: "Store not found in database" });

    const session = await getOfflineSessionByShop(shopname);
    if (!session)
      return res.status(500).json({ message: "No offline session found" });

    const client = new shopify.api.clients.Rest({ session });

    // 1) Search Shopify for the active easyappointment product
    const response = await client.get({
      path: "products",
      query: { title: "easyappointment product" },
    });

    const products = response.body.products;

    if (products.length === 0) {
      return res.status(404).json({
        message:
          "Could not find 'easyappointment product' on the Shopify store.",
      });
    }

    const correctProduct = products[0];

    // 2) Check if it is active
    if (correctProduct.status !== "active") {
      console.log(
        "⚠️ The product was found but is set to Draft. Please make it Active in Shopify Admin.",
      );
    }

    // 3) Update your database
    await store.update({ productId: String(correctProduct.id) });

    return res.json({
      message: "✅ Successfully updated database with the correct Product ID!",
      newProductId: correctProduct.id,
      productTitle: correctProduct.title,
      status: correctProduct.status,
    });
  } catch (err) {
    console.error("Fixer error:", err);
    return res
      .status(500)
      .json({ message: "Failed to fix product link", error: err.message });
  }
});

export default router;
