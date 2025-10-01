// // shopify.js
// import { BillingInterval, LATEST_API_VERSION, DeliveryMethod } from "@shopify/shopify-api";
// import { shopifyApp } from "@shopify/shopify-app-express";
// import { createPostgreSQLSessionStorage } from './db-config/dbconfig.js';
// import { restResources } from "@shopify/shopify-api/rest/admin/2024-10";

// const sessionDataBase = await createPostgreSQLSessionStorage();

// const shopify = shopifyApp({
//   api: {
//     apiVersion: LATEST_API_VERSION,
//     restResources,
//     billing: undefined,
//   },
//   auth: {
//     path: "/api/auth",
//     callbackPath: "/api/auth/callback",
//   },
//   webhooks: {
//     path: "/api/webhooks", // all webhooks come here

//     handlers: {
//       ORDERS_CREATE: {
//         deliveryMethod: DeliveryMethod.Http,
//         callbackUrl: "/api/webhooks/orders/create",
//         callback: async (topic, shop, body) => {
//           const payload = JSON.parse(body);
//           console.log("ORDERS_CREATE webhook received from:", shop);
//           console.log("Payload:", payload);
//         },
//       },
//     },
//   },
//   sessionStorage: sessionDataBase,
// });

// export default shopify;
// export const sessionStorage = sessionDataBase;

// shopify.js
import { BillingInterval, LATEST_API_VERSION, DeliveryMethod } from "@shopify/shopify-api";
import { shopifyApp } from "@shopify/shopify-app-express";
import { createPostgreSQLSessionStorage } from './db-config/dbconfig.js';
import { restResources } from "@shopify/shopify-api/rest/admin/2024-10";

const sessionDataBase = await createPostgreSQLSessionStorage();

const shopify = shopifyApp({
  api: {
    apiVersion: LATEST_API_VERSION,
    restResources,
    billing: undefined,
    // Add these missing configurations
    future: {
      customerAddressDefaultFix: true,
      lineItemBilling: true,
      unstable_managedPricingSupport: true,
    },
  },
  auth: {
    path: "/api/auth",
    callbackPath: "/api/auth/callback",
  },
  webhooks: {
    path: "/api/webhooks",
    handlers: {
      ORDERS_CREATE: {
        deliveryMethod: DeliveryMethod.Http,
        callbackUrl: "/api/webhooks/orders/create",
        callback: async (topic, shop, body) => {
          const payload = JSON.parse(body);
          console.log("ORDERS_CREATE webhook received from:", shop);
          console.log("Payload:", payload);
        },
      },
    },
  },
  sessionStorage: sessionDataBase,
  // Add these critical configurations for embedded apps
  // useOnlineTokens: false,
  // exitIframePath: "/exitiframe",
  useOnlineTokens: true, // Important for embedded apps
  isEmbeddedApp: true,   // Important!
});

export default shopify;
export const sessionStorage = sessionDataBase;
