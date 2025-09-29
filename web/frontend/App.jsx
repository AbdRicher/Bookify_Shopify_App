import { HashRouter } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NavMenu } from "@shopify/app-bridge-react";
import Routes from "./Routes";
import { QueryProvider, PolarisProvider } from "./components";
import { useEffect } from "react";
import createApp from "@shopify/app-bridge";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

export default function App() {
  console.log("app main file called");

  const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", {
    eager: true,
  });

  const { t } = useTranslation();

  // Initialize App Bridge
  useEffect(() => {
    const host = new URLSearchParams(window.location.search).get("host");
    
    if (host && VITE_SHOPIFY_API_KEY) {
      const app = createApp({
        apiKey: VITE_SHOPIFY_API_KEY,
        host: host,
        forceRedirect: true,
      });
      
      console.log("App Bridge initialized:", app);
      
      // Store app instance globally for App Bridge React components to use
      window.__SHOPIFY_DEV_HOST = host;
      window.__SHOPIFY_APP = app;
    }
  }, []);

  return (
    <HashRouter>
      <PolarisProvider>
        <QueryProvider>
          <NavMenu>
            <a href="/" rel="home">
              Home
            </a>
            <a href="/services">Services</a>
          </NavMenu>
          <Routes pages={pages} />
        </QueryProvider>
      </PolarisProvider>
    </HashRouter>
  );
}