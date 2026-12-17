// Checks the JSON sent to the API. The patterns are the ones the frontend uses (Assignment 3).
// Each function returns a list of problems; an empty list means the data is correct.
const PATTERNS = {
  name: /^[A-Za-z][A-Za-z .'-]{2,49}$/,
  email: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
  phone: /^(?:\+92|0)3\d{2}-?\d{7}$/,
  address: /^(?=.*[A-Za-z])[A-Za-z0-9\s,.#/-]{10,150}$/,
  city: /^[A-Za-z][A-Za-z ]{1,39}$/
};

const MAX_QUANTITY = 10;

// Text only: an object such as { "$ne": null } becomes '' (stops NoSQL injection)
const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Reports fields that should not be there, e.g. a "price" sent by the browser
function extraFields(object, allowed) {
  return Object.keys(object || {})
    .filter((key) => !allowed.includes(key))
    .map((key) => `${key}: this field is not allowed`);
}

function checkRegister(body) {
  const problems = extraFields(body, ['name', 'email', 'password']);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!PATTERNS.name.test(text(body.name))) problems.push('name: use 3 to 50 letters');
  if (!PATTERNS.email.test(text(body.email))) problems.push('email: enter a valid email address');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    problems.push('password: use at least 8 characters with a letter and a number');
  }
  // bcrypt reads only the first 72 bytes
  if (Buffer.byteLength(password) > 72) problems.push('password: too long');
  return problems;
}

function checkLogin(body) {
  const problems = extraFields(body, ['email', 'password']);
  if (!PATTERNS.email.test(text(body.email))) problems.push('email: enter a valid email address');
  if (typeof body.password !== 'string' || !body.password) problems.push('password: enter your password');
  return problems;
}

function checkOrder(body) {
  const problems = extraFields(body, ['items', 'shipping']);

  if (!Array.isArray(body.items) || body.items.length === 0) {
    problems.push('items: your cart is empty');
  } else if (body.items.length > 50) {
    problems.push('items: too many items');
  } else {
    body.items.forEach((item, i) => {
      problems.push(...extraFields(item, ['productId', 'size', 'quantity']).map((p) => `items.${i}.${p}`));
      if (!item || !text(item.productId) || !text(item.size)) problems.push(`items.${i}: product and size are required`);
      else if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
        problems.push(`items.${i}.quantity: must be 1 to ${MAX_QUANTITY}`);
      }
    });
  }

  const shipping = body.shipping || {};
  problems.push(...extraFields(shipping, ['fullName', 'email', 'phone', 'address', 'city']).map((p) => `shipping.${p}`));
  if (!PATTERNS.name.test(text(shipping.fullName))) problems.push('fullName: use 3 to 50 letters');
  if (!PATTERNS.email.test(text(shipping.email))) problems.push('email: enter a valid email address');
  if (!PATTERNS.phone.test(text(shipping.phone))) problems.push('phone: use a Pakistani mobile number, e.g. 0311-1234567');
  if (!PATTERNS.address.test(text(shipping.address))) problems.push('address: enter the full address (10 to 150 characters)');
  if (!PATTERNS.city.test(text(shipping.city))) problems.push('city: choose a city');
  return problems;
}

// Sends 400 and returns true when there are problems
function sendProblems(res, problems) {
  if (problems.length === 0) return false;
  res.status(400).json({ detail: `Invalid request - ${problems.join('; ')}` });
  return true;
}

module.exports = { text, checkRegister, checkLogin, checkOrder, sendProblems };
