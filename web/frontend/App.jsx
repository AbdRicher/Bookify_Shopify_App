// import { BrowserRouter, Link } from "react-router-dom"
// import { useTranslation } from "react-i18next"
// import { NavMenu } from "@shopify/app-bridge-react"
// import Routes from "./Routes"
// import { QueryProvider, PolarisProvider } from "./components"

// export default function App() {
//   console.log("app min file clled")
//   // Any .tsx or .jsx files in /pages will become a route
//   // See documentation for <Routes /> for more info
//   const pages = import.meta.glob("./pages/**/!(*.test.[jt]sx)*.([jt]sx)", {
//     eager: true,
//   })

//   const { t } = useTranslation()

//   return (
//     <PolarisProvider>
//       <BrowserRouter>
//         <QueryProvider>
//           <NavMenu>
//             <Link to="/" rel="home" />
//             <Link to="/services">Services</Link>
//           </NavMenu>
//           <Routes pages={pages} />
//         </QueryProvider>
//       </BrowserRouter>
//     </PolarisProvider>
//   )
// }

//App.jsx
// src/App.jsx
import { BrowserRouter, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { NavMenu } from "@shopify/app-bridge-react";
import Routes from "./Routes";
import { QueryProvider, PolarisProvider } from "./components";

export default function App() {
  console.log("🚀 App main file called");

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
            <Link to="/" rel="home">
              {t?.("Home") || "Home"}
            </Link>
            <Link to="/services">{t?.("Services") || "Services"}</Link>
          </NavMenu>

          <Routes pages={pages} />
        </PolarisProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}
