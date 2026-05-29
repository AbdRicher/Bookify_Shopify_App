import {
  BillingInterval,
  LATEST_API_VERSION,
  DeliveryMethod,
} from "@shopify/shopify-api";
import { shopifyApp } from "@shopify/shopify-app-express";
import { createPostgreSQLSessionStorage } from "./db-config/dbconfig.js";
import { restResources } from "@shopify/shopify-api/rest/admin/2024-10";
import PrivacyWebhookHandlers from "./privacy.js"; // ✨ Import your actual webhooks here

const sessionDataBase = await createPostgreSQLSessionStorage();

const shopify = shopifyApp({
  api: {
    apiVersion: LATEST_API_VERSION,
    restResources,
    billing: undefined,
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
    handlers: PrivacyWebhookHandlers, // ✨ Plug them all in here cleanly
  },
  sessionStorage: sessionDataBase,
  useOnlineTokens: true,
  isEmbeddedApp: true,
});

export default shopify;
export const sessionStorage = sessionDataBase;