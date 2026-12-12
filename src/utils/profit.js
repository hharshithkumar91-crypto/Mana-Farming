/**
 * Calculates the estimated net return a farmer receives after declared selling expenses.
 *
 * This is an estimate, not a guaranteed payment. All values must be non-negative finite numbers.
 * The function is pure (no side effects), testable, and reusable across API, CLI, and reporting tools.
 *
 * @param {Object} params
 * @param {number} params.quantityKg - Harvest quantity in kilograms (must be >= 0)
 * @param {number} params.pricePerKg - Sale price per kg in rupees (must be >= 0)
 * @param {number} params.transportCost - Estimated transport cost in rupees (must be >= 0)
 * @param {number} params.handlingCost - Estimated handling/loading fees in rupees (must be >= 0)
 * @param {number} params.commission - Agent/commission fee in rupees (must be >= 0)
 * @returns {Object} Contains:
 *   - grossSale: quantityKg * pricePerKg, rounded to 2 decimal places
 *   - totalExpenses: transportCost + handlingCost + commission, rounded to 2 decimal places
 *   - estimatedNetReturn: grossSale - totalExpenses, rounded to 2 decimal places
 * @throws {Error} If any value is not a non-negative finite number
 *
 * Example:
 *   calculateNetReturn({ quantityKg: 500, pricePerKg: 50, transportCost: 1000, handlingCost: 500, commission: 200 })
 *   => { grossSale: 25000, totalExpenses: 1700, estimatedNetReturn: 23300 }
 */
function calculateNetReturn({
  quantityKg,
  pricePerKg,
  transportCost,
  handlingCost,
  commission
}) {
  const values = [quantityKg, pricePerKg, transportCost, handlingCost, commission];

  const hasInvalidValue = values.some(
    (val) => !Number.isFinite(val) || typeof val !== "number" || val < 0
  );

  if (hasInvalidValue) {
    throw new Error(
      "Invalid financial input: all values must be non-negative finite numbers."
    );
  }

  const grossSale = quantityKg * pricePerKg;
  const totalExpenses = transportCost + handlingCost + commission;
  const estimatedNetReturn = grossSale - totalExpenses;

  return {
    grossSale: Number(grossSale.toFixed(2)),
    totalExpenses: Number(totalExpenses.toFixed(2)),
    estimatedNetReturn: Number(estimatedNetReturn.toFixed(2))
  };
}

/**
 * Calculates the percentage loss or gain relative to gross sale.
 *
 * @param {Object} params Same params as calculateNetReturn
 * @returns {number} Net return as a percentage of gross sale (can be negative)
 * @throws {Error} If any value is invalid
 */
function calculateNetReturnPercent({
  quantityKg,
  pricePerKg,
  transportCost,
  handlingCost,
  commission
}) {
  const net = calculateNetReturn({
    quantityKg,
    pricePerKg,
    transportCost,
    handlingCost,
    commission
  });

  const gross = net.grossSale;
  if (gross === 0) {
    return 0; // avoid division by zero; caller can decide what to do
  }

  return Number(((net.estimatedNetReturn / gross) * 100).toFixed(2));
}

module.exports = { calculateNetReturn, calculateNetReturnPercent };