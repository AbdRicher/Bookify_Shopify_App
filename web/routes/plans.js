import express from "express";
import shopify from "../shopify.js"; // Ensure this import path is correct for your project
import { sequelize, Service, Store } from "../models/index.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    console.log("🔍 Fetching current plan for store...");
    const session = res.locals.shopify.session;

    if (!session?.shop) {
      return res
        .status(401)
        .json({ error: "Unauthorized: missing shop session" });
    }

    const storeName = session.shop;

    const [store] = await Store.findOrCreate({
      where: { storeName },
      defaults: {
        storeName,
        startTime: null,
        endTime: null,
        productCreated: false,
        plan: "Free",
      },
    });

    // 👈 Count existing services for this store
    const serviceCount = await Service.count({
      where: { storeid: store.id },
    });

    return res.status(200).json({
      currentPlan: store.plan || "Free",
      serviceCount: serviceCount, // 👈 Send the count to the frontend
      shop: storeName,
      plans: [
        {
          name: "Free",
          priceMonthly: 0,
          currency: "USD",
          features: [
            "Basic dashboard access",
            "Create up to 3 services",
            "Standard support",
          ],
        },
        {
          name: "Pro",
          priceMonthly: 5,
          currency: "USD",
          features: [
            "Unlimited service creation",
            "Advanced analytics",
            "Priority support",
          ],
        },
      ],
    });
  } catch (err) {
    console.error("❌ Error fetching plans:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: err.message });
  }
});
// 2. Initiate Shopify Billing (New Route)
router.post("/upgrade", async (req, res) => {
  try {
    const session = res.locals.shopify.session;

    if (!session?.shop) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Create a GraphQL client to talk to Shopify
    const client = new shopify.api.clients.Graphql({ session });

    // Where Shopify sends the user AFTER they approve the charge
    // Note: Adjust the host URL dynamically based on your app setup if needed
    const returnUrl = `https://${shopify.api.config.hostName}/api/plans/callback?shop=${session.shop}`;

    const mutation = `
      mutation AppSubscriptionCreate($name: String!, $lineItems: [AppSubscriptionLineItemInput!]!, $returnUrl: URL!) {
        appSubscriptionCreate(name: $name, returnUrl: $returnUrl, lineItems: $lineItems) {
          userErrors { field message }
          appSubscription { id }
          confirmationUrl
        }
      }
    `;

    const variables = {
      name: "Pro Plan",
      returnUrl: returnUrl,
      lineItems: [
        {
          plan: {
            appRecurringPricingDetails: {
              price: { amount: 5.0, currencyCode: "USD" },
              interval: "EVERY_30_DAYS",
            },
          },
        },
      ],
    };

    const response = await client.request(mutation, { variables });
    const data = response?.data?.appSubscriptionCreate;

    if (!data) {
      return res
        .status(500)
        .json({ error: "Failed to initiate billing: missing response data" });
    }

    if (data.userErrors?.length > 0) {
      console.error("Billing errors:", data.userErrors);
      return res.status(400).json({ error: data.userErrors[0].message });
    }

    // Send the Shopify checkout URL back to the frontend
    return res.status(200).json({ confirmationUrl: data.confirmationUrl });
  } catch (err) {
    console.error("❌ Error creating subscription:", err);
    return res.status(500).json({ error: "Failed to initiate billing" });
  }
});

// 3. Billing Callback to Update DB (New Route)
// Note: This is a GET request because Shopify redirects the browser here
router.get("/callback", async (req, res) => {
  try {
    const { shop, charge_id } = req.query;

    if (!shop || !charge_id) {
      return res.status(400).send("Missing shop or charge ID parameters.");
    }

    // Update the store database plan to "Pro"
    await Store.update({ plan: "Pro" }, { where: { storeName: shop } });

    console.log(`✅ Store ${shop} successfully upgraded to Pro!`);

    // Redirect the user back to the embedded Shopify App Admin UI
    const redirectUrl = `https://${shop}/admin/apps/${process.env.SHOPIFY_API_KEY}`;
    res.redirect(redirectUrl);
  } catch (err) {
    console.error("❌ Error processing subscription callback:", err);
    res.status(500).send("An error occurred processing your payment approval.");
  }
});

export default router;
