import { useAuthenticatedFetch } from "./useAuthenticatedFetch";
import { useMemo } from "react";
import { useQuery } from "react-query";

/**
 * A hook for querying your custom app data.
 * @desc A thin wrapper around useAuthenticatedFetch and react-query's useQuery.
 */
export const useAppQuery = ({ url, fetchInit = {}, reactQueryOptions = {} }) => {
  const authenticatedFetch = useAuthenticatedFetch();
  
  const fetch = useMemo(() => {
    return async () => {
      const response = await authenticatedFetch(url, fetchInit);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }
      
      return response.json();
    };
  }, [url, JSON.stringify(fetchInit), authenticatedFetch]);

  return useQuery(url, fetch, {
    ...reactQueryOptions,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};