import shopify from "../shopify.js";
import db from "../models/index.js"; // ✨ Import your database here (adjust path if needed)

export async function ensureProxyProductExists(session) {
  console.log("Ensuring proxy product exists... for shop:", session.shop);
  const client = new shopify.api.clients.Graphql({ session });
  const handle = "easyappointment-product";

  let activeProductId = null;

  // 1. Check if the product already exists by handle
  const checkQuery = `
    query getProductByHandle($handle: String!) {
      productByHandle(handle: $handle) {
        id
        title
      }
    }
  `;

  try {
    const checkResponse = await client.request(checkQuery, {
      variables: { handle },
    });

    if (checkResponse.data?.productByHandle) {
      console.log("Proxy product already exists. Skipping creation.");
      activeProductId = checkResponse.data.productByHandle.id;
    } else {
      // 2. Create (or upsert) the product using the modern productSet mutation
      const createMutation = `
        mutation UpsertProxyProductByHandle(
          $input: ProductSetInput!
          $identifier: ProductSetIdentifiers
          $synchronous: Boolean!
        ) {
          productSet(synchronous: $synchronous, input: $input, identifier: $identifier) {
            product {
              id
              title
              handle
              status
            }
            userErrors {
              field
              message
            }
          }
        }
      `;

      // 3. Define the minimal, valid schema for a single-variant proxy product
      const createVariables = {
        synchronous: true,
        identifier: {
          handle: handle,
        },
        input: {
          title: "easyappointment product",
          handle: handle,
          status: "ACTIVE",
          productOptions: [
            {
              name: "Title",
              values: [{ name: "Default" }],
            },
          ],
          variants: [
            {
              optionValues: [
                {
                  optionName: "Title",
                  name: "Default",
                },
              ],
              price: 1.0,
            },
          ],
        },
      };

      const createResponse = await client.request(createMutation, {
        variables: createVariables,
      });

      const errors = createResponse.data?.productSet?.userErrors;
      if (errors && errors.length > 0) {
        console.error("Failed to create proxy product:", JSON.stringify(errors, null, 2));
        return null;
      }

      console.log("Successfully created proxy product!");
      activeProductId = createResponse.data?.productSet?.product?.id;
    }

    // ====================================================================
    // ✨ THE FIX: FORCE DATABASE SYNC
    // Regardless of whether it was found or created, force the DB to update.
    // ====================================================================
    if (activeProductId) {
      // Strip "gid://shopify/Product/" if present to just store the raw number
      const cleanId = activeProductId.includes("gid://")
        ? activeProductId.split('/').pop()
        : activeProductId;

      try {
        const { Store } = db;
        const storeRecord = await Store.findOne({ where: { storeName: session.shop } });

        if (storeRecord) {
          await storeRecord.update({ productId: cleanId });
          console.log(`✅ Database synced! Store now points to active Product ID: ${cleanId}`);
        } else {
          console.log(`⚠️ Store not found in DB yet. (ID to save: ${cleanId})`);
        }
      } catch (dbErr) {
        console.error("Database update failed inside productcreation:", dbErr.message);
      }
    }

    return activeProductId;

  } catch (error) {
    console.error("GraphQL error creating proxy product:", error);
  }
}