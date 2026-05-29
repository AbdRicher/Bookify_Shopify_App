import { DeliveryMethod } from "@shopify/shopify-api";
import db from "./models/index.js";
import shopify from "./shopify.js";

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
      try {
        const { Booking, User } = db;
        const order = JSON.parse(body);

        const bookingAttr = order.note_attributes?.find(
          (attr) => attr.name === "bookingId",
        );

        if (!bookingAttr || !bookingAttr.value) {
          console.log("Not an app booking. Ignoring order.");
          return;
        }

        const bookingId = bookingAttr.value;
        const booking = await Booking.findByPk(bookingId);

        if (!booking) {
          console.log(`Booking ID ${bookingId} not found in database.`);
          return;
        }

        const user = await User.findByPk(booking.userId);
        if (user) {
          const billing = order.billing_address || {};
          const customer = order.customer || {};

          await user.update({
            firstName: billing.first_name || customer.first_name || user.firstName,
            lastName: billing.last_name || customer.last_name || user.lastName,
            phone: customer.phone || billing.phone || user.phone,
            street: billing.address1 || user.street,
            apartment: billing.address2 || user.apartment,
            city: billing.city || user.city,
            state: billing.province || user.state,
            postalCode: billing.zip || user.postalCode,
          });
        }

        if (booking.isAdvancePayment && booking.paymentType === "advance") {
          await booking.update({
            shopifyOrderId: String(order.id),
            status: "pending",
          });
        } else {
          await booking.update({
            shopifyOrderId: String(order.id),
            status: "confirmed",
          });
        }

        console.log(`✅ SUCCESS: Booking ${booking.id} confirmed via Order ${order.id}`);
      } catch (err) {
        console.error("❌ Error processing ORDERS_CREATE webhook:", err.message);
      }
    },
  },

  // ✨ NEW WEBHOOK: Auto-recreate product if Admin deletes it
  PRODUCTS_DELETE: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      try {
        console.log("PRODUCT DELETE Webhook triggered");
        const { Store } = db;
        const payload = JSON.parse(body);
        const deletedProductId = String(payload.id);

        const store = await Store.findOne({ where: { storeName: shop } });
        if (!store) return;

        // Extract raw ID just in case it's saved as a GID
        let savedId = store.productId;
        if (savedId && savedId.includes("gid://")) {
          savedId = savedId.split('/').pop();
        }

        // If the deleted product matches our saved base product
        if (deletedProductId === savedId) {
          console.log(`⚠️ Admin deleted the base product! Auto-recreating...`);

          const { default: shopify } = await import("./shopify.js");
          const session = await shopify.config.sessionStorage.findSessionsByShop(shop);
          if (!session || session.length === 0) return;

          const graphqlClient = new shopify.api.clients.Graphql({ session: session[0] });
          const handle = "easyappointment-product";

          // Use the modern productSet mutation from your installation script
          const createMutation = `
            mutation UpsertProxyProductByHandle(
              $input: ProductSetInput!
              $identifier: ProductSetIdentifiers
              $synchronous: Boolean!
            ) {
              productSet(synchronous: $synchronous, input: $input, identifier: $identifier) {
                product { id }
                userErrors { field message }
              }
            }
          `;

          const createVariables = {
            synchronous: true,
            identifier: {
              handle: handle,
            },
            input: {
              title: "easyappointment product",
              handle: handle,
              status: "ACTIVE",
              productType: "Service",
              vendor: "Bookify",
              productOptions: [
                {
                  name: "Title",
                  values: [{ name: "Default" }],
                },
              ],
              variants: [
                {
                  optionValues: [
                    {
                      optionName: "Title",
                      name: "Default",
                    },
                  ],
                  price: 1.0,
                },
              ],
            },
          };

          const res = await graphqlClient.request(createMutation, {
            variables: createVariables
          });

          const newGid = res.data?.productSet?.product?.id;
          const errors = res.data?.productSet?.userErrors;

          if (errors && errors.length > 0) {
            console.error("❌ Failed to auto-recover product:", errors);
            return;
          }

          if (newGid) {
            const newId = newGid.split('/').pop();
            await store.update({ productId: newId });
            console.log(`✅ Base product recovered successfully! New ID: ${newId}`);
          }
        }
      } catch (err) {
        console.error("❌ Error processing PRODUCTS_DELETE webhook:", err.message);
      }
    },
  },
  // ✨ MOVED FROM SHOPIFY.JS: Clean up sessions when merchant uninstalls app
  APP_UNINSTALLED: {
    deliveryMethod: DeliveryMethod.Http,
    callbackUrl: "/api/webhooks",
    callback: async (topic, shop, body, webhookId) => {
      try {
        console.log(`🗑️ App uninstalled from: ${shop}`);
        const { sessionStorage } = await import("./shopify.js");
        await sessionStorage.deleteSessions([shop]);
        console.log(`✅ Cleared database sessions for ${shop}`);
      } catch (err) {
        console.error("❌ Error processing APP_UNINSTALLED webhook:", err.message);
      }
    },
  }
};
