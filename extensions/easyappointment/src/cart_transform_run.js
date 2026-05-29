// @ts-check

/**
 * @typedef {import("../generated/api").CartTransformRunInput} CartTransformRunInput
 * @typedef {import("../generated/api").CartTransformRunResult} CartTransformRunResult
 */

/**
 * @type {CartTransformRunResult}
 */
const NO_CHANGES = {
  operations: [],
};

/**
 * @param {CartTransformRunInput} input
 * @returns {CartTransformRunResult}
 */
export function cartTransformRun(input) {
  // 1. Extract the custom attributes we appended to the checkout URL
  const attributes = input.cart.attribute || [];
  const serviceNameAttr = attributes.find((attr) => attr.key === "serviceName");
  const servicePriceAttr = attributes.find(
    (attr) => attr.key === "servicePrice",
  );

  // 2. If the attributes don't exist or the cart is empty, do nothing
  if (
    !serviceNameAttr ||
    !servicePriceAttr ||
    !input.cart.lines ||
    input.cart.lines.length === 0
  ) {
    return NO_CHANGES;
  }

  const serviceName = serviceNameAttr.value;
  // Ensure the price is safely parsed and formatted to 2 decimal places
  const servicePrice = parseFloat(servicePriceAttr.value).toFixed(2);

  // 3. Apply the update operation to the line item(s) in the cart
  const operations = input.cart.lines.map((line) => {
    return {
      update: {
        cartLineId: line.id,
        title: serviceName,
        price: {
          adjustment: {
            fixedPricePerUnit: {
              amount: servicePrice,
            },
          },
        },
      },
    };
  });

  return {
    operations,
  };
}
