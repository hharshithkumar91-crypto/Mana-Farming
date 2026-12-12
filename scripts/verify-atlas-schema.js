/**
 * Read-only pre-flight inspection script for MongoDB Atlas.
 * Never writes, drops, or modifies documents or indexes.
 * Usage: MONGODB_URI="mongodb+srv://..." node scripts/verify-atlas-schema.js
 */
require('dotenv').config();
const mongoose = require('mongoose');

async function inspect() {
  const uri = String(process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('MONGODB_URI is required to run pre-flight inspection.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const names = collections.map((c) => c.name);

  console.log('Connected database:', db.databaseName);
  console.log('Collections:', names.length ? names.join(', ') : '(empty)');

  const targetCollections = ['users', 'products', 'orders', 'conversations', 'messages'];
  let totalExisting = 0;

  for (const name of targetCollections) {
    if (!names.includes(name)) {
      console.log(`- ${name}: 0 documents (collection does not exist yet)`);
      continue;
    }
    const count = await db.collection(name).countDocuments();
    totalExisting += count;
    const indexes = await db.collection(name).indexes();
    console.log(`- ${name}: ${count} documents | indexes: ${indexes.map((i) => i.name).join(', ')}`);
  }

  if (names.includes('users')) {
    const missingPhone = await db.collection('users').countDocuments({ phone: { $in: [null, ''] } });
    const dupPhones = await db.collection('users').aggregate([
      { $match: { phone: { $exists: true, $ne: '' } } },
      { $group: { _id: '$phone', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $limit: 5 },
    ]).toArray();
    console.log(`User phone hygiene -> missing: ${missingPhone}, duplicate phone groups (sample <=5): ${dupPhones.length}`);
  }

  console.log(totalExisting === 0 ? 'STATUS: ATLAS_DB_EMPTY (safe for initial seed)' : 'STATUS: ATLAS_DB_POPULATED (preserve existing data; test on snapshot before index changes)');
  await mongoose.connection.close();
}

inspect().catch(async (err) => {
  console.error('Pre-flight check failed:', err.message);
  await mongoose.connection.close().catch(() => null);
  process.exit(1);
});
