// Personal numbers from the roll number FA24-BCS-068, so N = 68.
const N = 68;

module.exports = {
  N,
  P: (N % 5) + 8, // 11 products in the seed
  S: (N % 4) + 4, // 4 products on one page
  L: (N % 6) + 2  // stock below 4 (but above 0) is "Low stock"
};
