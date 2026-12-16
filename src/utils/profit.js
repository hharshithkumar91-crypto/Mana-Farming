function calculateNetReturn({
  quantityKg,
  pricePerKg,
  transportCost,
  handlingCost,
  commission,
}) {
  const values = [quantityKg, pricePerKg, transportCost, handlingCost, commission];
  const hasInvalidValue = values.some(
    (val) => typeof val !== 'number' || !Number.isFinite(val) || val < 0
  );

  if (hasInvalidValue) {
    throw Object.assign(
      new Error('Invalid financial input: all values must be non-negative finite numbers.'),
      { status: 400 }
    );
  }

  const grossSale = quantityKg * pricePerKg;
  const totalExpenses = transportCost + handlingCost + commission;
  const estimatedNetReturn = grossSale - totalExpenses;

  return {
    grossSale: Number(grossSale.toFixed(2)),
    totalExpenses: Number(totalExpenses.toFixed(2)),
    estimatedNetReturn: Number(estimatedNetReturn.toFixed(2)),
  };
}

function calculateNetReturnPercent(params) {
  const net = calculateNetReturn(params);
  if (net.grossSale === 0) return 0;
  return Number(((net.estimatedNetReturn / net.grossSale) * 100).toFixed(2));
}

module.exports = { calculateNetReturn, calculateNetReturnPercent };
