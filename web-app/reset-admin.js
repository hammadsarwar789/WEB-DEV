// Sets a new password for an admin account, or creates the admin if that email has no account yet.
//   LAMA_MONGO_URI="mongodb+srv://..." node reset-admin.js
// Asks for the email and the new password, stores the password as a bcrypt hash.
const readline = require('readline');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./utils/config');
const User = require('./models/User');

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (q) => {
    process.stdout.write(q);
    const { value, done } = await lines.next();
    return done ? '' : value;
  };
  const uri = config.get('mongoURI');
  console.log(`Database: ${uri.replace(/\/\/[^@]*@/, '//***@')}`);

  const email = ((await ask('Admin email [admin@lama.test]: ')).trim() || 'admin@lama.test').toLowerCase();
  const password = await ask('New password (8+ characters): ');
  rl.close();
  if (password.length < 8) throw new Error('The password must be at least 8 characters.');

  await mongoose.connect(uri);
  const hash = await bcrypt.hash(password, await bcrypt.genSalt(10));
  const user = await User.findOne({ email });
  if (user) {
    user.password = hash;
    user.role = 'admin';
    await user.save();
    console.log(`Password changed. Log in at /auth/login as ${email}.`);
  } else {
    await User.create({ name: 'Store Admin', email, password: hash, role: 'admin' });
    console.log(`Admin account created. Log in at /auth/login as ${email}.`);
  }
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
