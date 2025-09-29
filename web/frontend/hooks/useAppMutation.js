import { useAuthenticatedFetch } from "./useAuthenticatedFetch";
import { useMutation } from "react-query";

/**
 * A hook for mutating (POST/PUT/DELETE) your custom app data.
 */
export const useAppMutation = ({ url, method = "POST", reactQueryOptions = {} }) => {
  const authenticatedFetch = useAuthenticatedFetch();

  const mutation = useMutation(
    async (data) => {
      const response = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }

      return response.json();
    },
    reactQueryOptions
  );

  return mutation;
};