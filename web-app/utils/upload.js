// multer setup for product photos: up to 5 JPG/PNG/WEBP/GIF files, 5 MB each,
// saved in public/uploads/products and served as /uploads/products/<file>
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads', 'products');
// Vercel's serverless functions cannot keep files, so uploads are switched off there (use photo links)
const UPLOADS_ENABLED = !process.env.VERCEL;
if (UPLOADS_ENABLED) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: function (req, file, cb) {
    cb(null, 'product-' + Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: function (req, file, cb) {
    if (!UPLOADS_ENABLED) {
      const off = new Error('Photo uploads are not available on this host. Paste image links instead.');
      off.status = 400;
      return cb(off);
    }
    const ok = /\.(jpe?g|png|webp|gif)$/i.test(file.originalname) && /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype);
    if (ok) return cb(null, true);
    const err = new Error('Images only (JPG, PNG, WEBP or GIF)');
    err.status = 400;
    cb(err);
  }
});

// Runs multer for the "images" field and resolves with an error message instead of throwing
function receiveImages(req, res) {
  return new Promise((resolve) => {
    upload.array('images', 5)(req, res, (err) => {
      if (!err) return resolve(null);
      resolve(err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller' : err.message);
    });
  });
}

function uploadedPaths(req) {
  return (req.files || []).map((f) => `/uploads/products/${f.filename}`);
}

// Delete local files that are no longer used by a product
function removeLocalImages(paths) {
  for (const p of paths) {
    if (typeof p !== 'string' || !p.startsWith('/uploads/products/')) continue;
    const file = path.join(UPLOAD_DIR, path.basename(p));
    fs.promises.unlink(file).catch(() => {});
  }
}

// Turn the form fields into product data. Returns { data, error }.
function productFromForm(body, newImages) {
  const sizes = String(body.sizes || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const urls = String(body.imageUrls || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => /^(https?:\/\/|\/)[^\s<>"']+$/.test(s));
  const price = Number(body.price);

  const data = {
    name: String(body.name || '').trim().toUpperCase(),
    color: String(body.color || '').trim() || 'Standard',
    price,
    category: body.category,
    description: String(body.description || '').trim(),
    sizes: [...new Set(sizes)],
    featured: body.featured === 'on' || body.featured === 'true' || body.featured === true,
    images: [...newImages, ...urls].slice(0, 8)
  };

  if (!data.name) return { error: 'Product name is required' };
  if (!Number.isFinite(price) || price < 0) return { error: 'Price must be a number of 0 or more' };
  if (!data.category) return { error: 'Choose a category' };
  return { data };
}

module.exports = { UPLOADS_ENABLED, receiveImages, uploadedPaths, removeLocalImages, productFromForm };
