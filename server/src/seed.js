import { seedIfEmpty } from './db.js';

seedIfEmpty()
  .then((n) => {
    console.log(n ? `Seeded ${n} products.` : 'Products already exist, skipping seed.');
    console.log('Seed complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
