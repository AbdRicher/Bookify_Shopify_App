import { BrowserRouter, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NavMenu } from "@shopify/app-bridge-react";
import Routes from "./Routes";
import { QueryProvider, PolarisProvider } from "./components";

export default function App() {
  // console.log("App main file called");

  const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", {
    eager: true,
  });

  const { t } = useTranslation();

  return (
    <BrowserRouter>
      {/* QueryProvider sets up App Bridge via @shopify/app-bridge-react */}
      <QueryProvider>
        <PolarisProvider>
          <NavMenu>
            <Link to="/" rel="home" />
            <Link to="/services">Services</Link>
            <Link to="/planning">Planning</Link>
            <Link to="/user-manual">User Manual</Link>
          </NavMenu>

          <Routes pages={pages} />
        </PolarisProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}
