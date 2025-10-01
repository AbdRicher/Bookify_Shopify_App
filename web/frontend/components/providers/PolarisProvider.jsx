import { useCallback } from "react";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import { getPolarisTranslations } from "../../utils/i18nUtils";
import { useNavigate } from "react-router-dom";

const VITE_SHOPIFY_API_KEY = "eebde75a5af1051a11d3a134bfa5837b";

function AppBridgeLink({ url, children, external, ...rest }) {
  const navigate = useNavigate();
  
  const handleClick = useCallback((e) => {
    e.preventDefault();
    navigate(url);
  }, [url, navigate]);

  const IS_EXTERNAL_LINK_REGEX = /^(?:[a-z][a-z\d+.-]*:|\/\/)/;

  if (external || IS_EXTERNAL_LINK_REGEX.test(url)) {
    return (
      <a {...rest} href={url} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <a {...rest} href={url} onClick={handleClick}>
      {children}
    </a>
  );
}

/**
 * Sets up the Polaris provider - App Bridge is handled by QueryProvider
 */
export function PolarisProvider({ children }) {
  const translations = getPolarisTranslations();

  return (
    <PolarisAppProvider i18n={translations} linkComponent={AppBridgeLink}>
      {children}
    </PolarisAppProvider>
  );
}