// 9950 -> "Rs.9,950.00" (always two decimals)
function formatPrice(n) {
  return 'Rs.' + Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

module.exports = { formatPrice };
