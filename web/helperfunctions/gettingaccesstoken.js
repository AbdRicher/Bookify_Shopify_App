import shopify, { sessionStorage } from "../shopify.js";

export async function getOfflineSessionByShop(shop) {
  try {
    const sessionId = shopify.api.session.getOfflineId(shop);
    const session = await sessionStorage.loadSession(sessionId);

    if (!session) throw new Error(`No session found for shop: ${shop}`);
    console.log(session)
    return session;
  } catch (err) {
    console.error("Failed to get offline session:", err);
    throw err;
  }
}
