import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider as AppBridgeProvider } from "@shopify/app-bridge-react";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function QueryProvider({ children }) {
  const host = new URLSearchParams(window.location.search).get("host");

  if (!VITE_SHOPIFY_API_KEY) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        ❌ Error: Shopify API Key not configured.
      </div>
    );
  }

  if (!host) {
    return (
      <div style={{ padding: "20px", color: "orange" }}>
        ⚠ Warning: Missing 'host' parameter.
        <br />
        This app must be loaded within Shopify Admin.
      </div>
    );
  }

  const config = {
    apiKey: VITE_SHOPIFY_API_KEY,
    host: host,
    forceRedirect: true,
  };

  return (
    <AppBridgeProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </AppBridgeProvider>
  );
}