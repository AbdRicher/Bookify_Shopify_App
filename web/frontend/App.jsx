import { HashRouter } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NavMenu } from "@shopify/app-bridge-react";
import Routes from "./Routes";
import { QueryProvider, PolarisProvider } from "./components";

export default function App() {
  console.log("app main file called");

  const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", {
    eager: true,
  });

  const { t } = useTranslation();

  return (
    <PolarisProvider>
      {/* ✅ Replace BrowserRouter with HashRouter */}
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
    </PolarisProvider>
  );
}
