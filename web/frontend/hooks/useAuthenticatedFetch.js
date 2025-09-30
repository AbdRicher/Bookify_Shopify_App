// useAuthenticatedFetch.js
"use client";

import { useRef, useEffect } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticatedFetch, getSessionToken } from "@shopify/app-bridge-utils";
import { Redirect } from "@shopify/app-bridge/actions";

export function useAuthenticatedFetch() {
  const app = useAppBridge();
  const fetchRef = useRef(null);

  useEffect(() => {
    let canceled = false;

    async function init() {
      if (!app) {
        console.warn("useAuthenticatedFetch: app missing - provider may not be mounted yet");
        return;
      }

      if (app.ready) {
        try {
          await app.ready;
        } catch (e) {
          console.warn("app.ready rejected:", e);
        }
      }

      const adaptedApp =
        typeof app.subscribe === "function"
          ? app
          : { ...app, subscribe: (...args) => app.protocol && app.protocol.subscribe(...args) };

      try {
        fetchRef.current = authenticatedFetch(adaptedApp);
        console.log("useAuthenticatedFetch: authenticatedFetch initialized");
      } catch (err) {
        console.warn("authenticatedFetch init failed:", err);
        fetchRef.current = null;
      }

      if (canceled) fetchRef.current = null;
    }

    init();
    return () => {
      canceled = true;
    };
  }, [app]);

  return async (uri, options = {}) => {
    if (fetchRef.current) {
      const res = await fetchRef.current(uri, options);
      await checkHeadersForReauthorization(res.headers, app);
      return res;
    }

    if (app) {
      try {
        const token = await getSessionToken(app);
        const headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
        return await window.fetch(uri, { ...options, headers });
      } catch (err) {
        console.warn("getSessionToken failed, falling back to window.fetch", err);
      }
    }
    return window.fetch(uri, options);
  };
}

async function checkHeadersForReauthorization(headers, app) {
  if (!headers) return;
  try {
    if (headers.get("X-Shopify-API-Request-Failure-Reauthorize") === "1") {
      const authUrlHeader =
        headers.get("X-Shopify-API-Request-Failure-Reauthorize-Url") || `/api/auth`;
      const redirect = Redirect.create(app);
      redirect.dispatch(
        Redirect.Action.REMOTE,
        authUrlHeader.startsWith("/")
          ? `https://${window.location.host}${authUrlHeader}`
          : authUrlHeader
      );
    }
  } catch (e) {
    console.warn("checkHeadersForReauthorization error:", e);
  }
}
