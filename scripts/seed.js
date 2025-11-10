// scripts/seed.js
// Seed script to insert sample users (guides + gear owners), profiles, services and gear.
// Usage (PowerShell):
// $env:DB_HOST='localhost'; $env:DB_PORT='5432'; $env:DB_USERNAME='postgres'; $env:DB_PASSWORD='password'; $env:DB_DATABASE='sahabat_db'; node .\scripts\seed.js

const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USERNAME || process.env.USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'postgres',
});

async function run() {
  console.log('Starting seed...');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Helper to insert user
    async function insertUser({ id, email, password, fullName, role }) {
      const passwordHash = await bcrypt.hash(password, 10);
      const createdAt = new Date().toISOString();
      const updatedAt = createdAt;
      await client.query(
        `INSERT INTO users(id, email, "passwordHash", "fullName", "role", "createdAt", "updatedAt") VALUES($1,$2,$3,$4,$5,$6,$7)`,
        [id, email, passwordHash, fullName, role, createdAt, updatedAt]
      );
    }

    async function insertProfile({ id, userId, bio = null, experience = null, certifications = null, storeName = null, storeAddress = null }) {
      const createdAt = new Date().toISOString();
      const updatedAt = createdAt;
      await client.query(
        `INSERT INTO profiles(id, bio, experience, certifications, "storeName", "storeAddress", "userId", "createdAt", "updatedAt") VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, bio, experience, certifications, storeName, storeAddress, userId, createdAt, updatedAt]
      );
    }

    async function insertService({ id, title, description, location, pricePerDay, maxGroupSize, guideId }) {
      const createdAt = new Date().toISOString();
      const updatedAt = createdAt;
      await client.query(
        `INSERT INTO services(id, title, description, location, "pricePerDay", "maxGroupSize", "guideId", "createdAt", "updatedAt") VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, title, description, location, pricePerDay, maxGroupSize, guideId, createdAt, updatedAt]
      );
    }

    async function insertServiceImage({ id, url, serviceId }) {
      await client.query(
        `INSERT INTO service_images(id, url, "serviceId") VALUES($1,$2,$3)`,
        [id, url, serviceId]
      );
    }

    async function insertGear({ id, name, description, category, brand, rentalPricePerDay, stock, ownerId }) {
      const createdAt = new Date().toISOString();
      const updatedAt = createdAt;
      await client.query(
        `INSERT INTO gear(id, name, description, category, brand, "rentalPricePerDay", stock, "ownerId", "createdAt", "updatedAt") VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [id, name, description, category, brand, rentalPricePerDay, stock, ownerId, createdAt, updatedAt]
      );
    }

    async function insertGearImage({ id, url, gearId }) {
      await client.query(
        `INSERT INTO gear_images(id, url, "gearId") VALUES($1,$2,$3)`,
        [id, url, gearId]
      );
    }

    // Create 3 guides
    const guides = [
      {
        email: 'agus.guide@example.com',
        password: 'guidepass1',
        fullName: 'Agus Pratama',
      },
      {
        email: 'lia.guide@example.com',
        password: 'guidepass2',
        fullName: 'Lia Sari',
      },
      {
        email: 'ryan.guide@example.com',
        password: 'guidepass3',
        fullName: 'Ryan Wijaya',
      },
    ];

    for (const g of guides) {
      const userId = crypto.randomUUID();
      const profileId = crypto.randomUUID();
      await insertUser({ id: userId, email: g.email, password: g.password, fullName: g.fullName, role: 'GUIDE' });

      await insertProfile({ id: profileId, userId, bio: `${g.fullName} experienced mountain guide`, experience: 5, certifications: JSON.stringify(['Basic Rescue', 'Wilderness First Aid']), storeName: null, storeAddress: null });

      // Add 2 services for each guide
      for (let i = 1; i <= 2; i++) {
        const serviceId = crypto.randomUUID();
        await insertService({ id: serviceId, title: `${g.fullName} - Trekking ${i}`, description: `Guided trekking package ${i} with ${g.fullName}`, location: 'Lombok', pricePerDay: 300000 + i * 50000, maxGroupSize: 6, guideId: userId });
        await insertServiceImage({ id: crypto.randomUUID(), url: `https://example.com/service_${userId}_${i}.jpg`, serviceId });
      }

      console.log(`Inserted GUIDE user ${g.email}`);
    }

    // Create 3 gear owners
    const owners = [
      { email: 'siti.store@example.com', password: 'ownerpass1', fullName: 'Siti Store', storeName: 'Siti Outdoor', storeAddress: 'Jl. Merbabu 12' },
      { email: 'dedi.store@example.com', password: 'ownerpass2', fullName: 'Dedi Rental', storeName: 'Dedi Gear', storeAddress: 'Jl. Rinjani 5' },
      { email: 'rini.store@example.com', password: 'ownerpass3', fullName: 'Rini Shop', storeName: 'Rini Trek', storeAddress: 'Jl. Bromo 8' },
    ];

    for (const o of owners) {
      const userId = crypto.randomUUID();
      const profileId = crypto.randomUUID();
      await insertUser({ id: userId, email: o.email, password: o.password, fullName: o.fullName, role: 'GEAR_OWNER' });

      await insertProfile({ id: profileId, userId, bio: null, experience: null, certifications: null, storeName: o.storeName, storeAddress: o.storeAddress });

      // Add 2 gear items per owner
      for (let i = 1; i <= 2; i++) {
        const gearId = crypto.randomUUID();
        await insertGear({ id: gearId, name: `${o.storeName} - Tent Model ${i}`, description: `Lightweight tent model ${i}`, category: 'tent', brand: 'CampX', rentalPricePerDay: 75000 + i * 5000, stock: 3 + i, ownerId: userId });
        await insertGearImage({ id: crypto.randomUUID(), url: `https://example.com/gear_${userId}_${i}.jpg`, gearId });
      }

      console.log(`Inserted GEAR_OWNER user ${o.email}`);
    }

    await client.query('COMMIT');
    console.log('Seed completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error during seed: ', err);
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
