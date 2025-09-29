import { HashRouter } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NavMenu, Provider as AppBridgeProvider } from "@shopify/app-bridge-react";
import Routes from "./Routes";
import { QueryProvider, PolarisProvider } from "./components";

export default function App() {
  console.log("App main file called");

  const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", {
    eager: true,
  });

  const { t } = useTranslation();

  // Get the host parameter from the URL
  const host = new URLSearchParams(window.location.search).get("host");
  
  // App Bridge configuration
  const appBridgeConfig = {
    apiKey: import.meta.env.VITE_SHOPIFY_API_KEY || process.env.SHOPIFY_API_KEY,
    host: host,
    forceRedirect: true,
  };

  console.log("App Bridge Config:", {
    apiKey: appBridgeConfig.apiKey ? "Present" : "Missing",
    host: appBridgeConfig.host ? "Present" : "Missing",
  });

  return (
    <PolarisProvider>
      <AppBridgeProvider config={appBridgeConfig}>
        <HashRouter>
          <QueryProvider>
            <NavMenu>
              <a href="/" rel="home">
                Home
              </a>
              <a href="/services">Services</a>
            </NavMenu>
            <Routes pages={pages} />
          </QueryProvider>
        </HashRouter>
      </AppBridgeProvider>
    </PolarisProvider>
  );
}