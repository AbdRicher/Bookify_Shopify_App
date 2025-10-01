import { DeliveryMethod } from "@shopify/shopify-api";
import db from "./models/index.js"

/**
 * @type {{[key: string]: import("@shopify/shopify-api").WebhookHandler}}
 */
export default {
  /**
   * Customers can request their data from a store owner. When this happens,
   * Shopify invokes this privacy webhook.
   *
   * https://shopify.dev/docs/apps/webhooks/configuration/mandatory-webhooks#customers-data_request
   */
  CUSTOMERS_DATA_REQUEST: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      const payload = JSON.parse(body);
      // Payload has the following shape:
      // {
      //   "shop_id": 954889,
      //   "shop_domain": "{shop}.myshopify.com",
      //   "orders_requested": [
      //     299938,
      //     280263,
      //     220458
      //   ],
      //   "customer": {
      //     "id": 191167,
      //     "email": "john@example.com",
      //     "phone": "555-625-1199"
      //   },
      //   "data_request": {
      //     "id": 9999
      //   }
      // }
    },
  },

  /**
   * Store owners can request that data is deleted on behalf of a customer. When
   * this happens, Shopify invokes this privacy webhook.
   *
   * https://shopify.dev/docs/apps/webhooks/configuration/mandatory-webhooks#customers-redact
   */
  CUSTOMERS_REDACT: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      const payload = JSON.parse(body);
      // Payload has the following shape:
      // {
      //   "shop_id": 954889,
      //   "shop_domain": "{shop}.myshopify.com",
      //   "customer": {
      //     "id": 191167,
      //     "email": "john@example.com",
      //     "phone": "555-625-1199"
      //   },
      //   "orders_to_redact": [
      //     299938,
      //     280263,
      //     220458
      //   ]
      // }
    },
  },

  /**
   * 48 hours after a store owner uninstalls your app, Shopify invokes this
   * privacy webhook.
   *
   * https://shopify.dev/docs/apps/webhooks/configuration/mandatory-webhooks#shop-redact
   */
  SHOP_REDACT: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      const payload = JSON.parse(body);
      // Payload has the following shape:
      // {
      //   "shop_id": 954889,
      //   "shop_domain": "{shop}.myshopify.com"
      // }
    },
  },

  ORDERS_CREATE: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      // console.log("In ORDERS_CREATE");

      try {
        const { Booking, User } = db;
        // console.log("ORDERS_CREATE webhook received from:", shop);
        const order = JSON.parse(body);

        // Debug log
        // console.log("Order ID:", order.id);
        // console.log("Customer email:", order?.customer?.email);

        // Process each line item (bookings are tied to variants)
        if (order.line_items && order.line_items.length > 0) {
          for (const item of order.line_items) {
            const variantId = String(item.variant_id);

            // 1) Find booking by variantId
            const booking = await Booking.findOne({ where: { variantId } });
            if (!booking) {
              // console.log(`No booking found for variantId ${variantId}`);
              continue;
            }

            // 2) Get the linked user
            const user = await User.findByPk(booking.userId);
            if (user) {
              const billing = order.billing_address || {};
              const customer = order.customer || {};

              // Only update fields Shopify provides
              await user.update({
                firstName:
                  billing.first_name || customer.first_name || user.firstName,
                lastName:
                  billing.last_name || customer.last_name || user.lastName,
                phone: customer.phone || billing.phone || user.phone,
                street: billing.address1 || user.street,
                apartment: billing.address2 || user.apartment,
                city: billing.city || user.city,
                state: billing.province || user.state,
                postalCode: billing.zip || user.postalCode,
                email: customer.email || user.email,
              });
            }

            // 3) Update booking with Shopify order ID and status
            if (booking.isAdvancePayment && booking.paymentType === "advance") {
              await booking.update({
                price: item.price,
                shopifyOrderId: order.id, // Link Shopify order
                status: "pending", // waiting for remaining payment
              });
              // console.log(`Booking ${booking.id} updated to PENDING_PAYMENT`);
            } else {
              await booking.update({
                price: item.price,
                shopifyOrderId: order.id,
                status: "confirmed",
              });
              // console.log(`Booking ${booking.id} updated to CONFIRMED`);
            }
          }
        }

        // console.log("✅ ORDERS_CREATE webhook processed successfully");
      } catch (err) {
        console.error("❌ Error processing ORDERS_CREATE webhook:", err);
      }
    },
  },
};
