import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Database Seeding...');

  // Clean existing data in reverse order of dependencies
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing database tables');

  // Password hashes
  const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);
  const ownerPasswordHash = await bcrypt.hash('Owner@12345', 10);
  const userPasswordHash = await bcrypt.hash('User@12345', 10);

  // 1. Create Admin User
  const admin = await prisma.user.create({
    data: {
      name: 'Administrator Master Account',
      email: 'admin@storehub.com',
      password: adminPasswordHash,
      address: '100 Silicon Valley Boulevard, Suite 500, San Jose, CA 95134',
      role: 'ADMIN',
    },
  });
  console.log(`✅ Created Admin: ${admin.email} (Password: Admin@12345)`);

  // 2. Create Store Owners
  const owner1 = await prisma.user.create({
    data: {
      name: 'Alexander Graham Bell Tech',
      email: 'owner.tech@storehub.com',
      password: ownerPasswordHash,
      address: '450 Innovation Parkway, Tech District, San Francisco, CA 94105',
      role: 'STORE_OWNER',
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: 'Chef Gordon Ramsay Bistro',
      email: 'owner.bistro@storehub.com',
      password: ownerPasswordHash,
      address: '782 Gourmet Culinary Avenue, Downtown, New York, NY 10001',
      role: 'STORE_OWNER',
    },
  });
  console.log(`✅ Created Store Owners: ${owner1.email}, ${owner2.email} (Password: Owner@12345)`);

  // 3. Create Normal Users
  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Jacqueline Smitherton',
      email: 'alice.smith@example.com',
      password: userPasswordHash,
      address: '123 Maple Blossom Way, Austin, TX 78701',
      role: 'USER',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Benjamin Franklin Richards',
      email: 'benjamin.r@example.com',
      password: userPasswordHash,
      address: '564 Pine Tree Lane, Seattle, WA 98101',
      role: 'USER',
    },
  });

  const user3 = await prisma.user.create({
    data: {
      name: 'Charlotte Elizabeth Cooper',
      email: 'charlotte.c@example.com',
      password: userPasswordHash,
      address: '890 Ocean Drive, Miami Beach, FL 33139',
      role: 'USER',
    },
  });
  console.log(`✅ Created Normal Users: ${user1.email}, ${user2.email}, ${user3.email} (Password: User@12345)`);

  // 4. Create Stores
  const store1 = await prisma.store.create({
    data: {
      name: 'Quantum Byte Electronics',
      email: 'contact@quantumbyte.com',
      address: '450 Innovation Parkway, Tech District, San Francisco, CA 94105',
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.create({
    data: {
      name: 'Grand Artisanal Bistro',
      email: 'contact@artisanalbistro.com',
      address: '782 Gourmet Culinary Avenue, Downtown, New York, NY 10001',
      ownerId: owner2.id,
    },
  });

  const store3 = await prisma.store.create({
    data: {
      name: 'Velocity Sports & Apparel',
      email: 'info@velocitysports.com',
      address: '320 Olympic Boulevard, Los Angeles, CA 90015',
    },
  });

  const store4 = await prisma.store.create({
    data: {
      name: 'EcoFriendly Organic Market',
      email: 'support@ecoorganic.com',
      address: '105 Green Earth Way, Portland, OR 97201',
    },
  });

  const store5 = await prisma.store.create({
    data: {
      name: 'Summit Bookstore & Cafe',
      email: 'hello@summitbooks.com',
      address: '640 Highland Avenue, Boulder, CO 80302',
    },
  });
  console.log(`✅ Created 5 Stores`);

  // 5. Create Sample Ratings
  await prisma.rating.createMany({
    data: [
      {
        userId: user1.id,
        storeId: store1.id,
        rating: 5,
        comment: 'Outstanding gadget collection and top-notch customer support!',
      },
      {
        userId: user2.id,
        storeId: store1.id,
        rating: 4,
        comment: 'Great selection of tech gear, fast checkout experience.',
      },
      {
        userId: user3.id,
        storeId: store1.id,
        rating: 5,
        comment: 'Exceptional warranty and helpful staff.',
      },
      {
        userId: user1.id,
        storeId: store2.id,
        rating: 5,
        comment: 'Exquisite cuisine, wonderful ambiance, and fine wine pairing.',
      },
      {
        userId: user2.id,
        storeId: store2.id,
        rating: 4,
        comment: 'Delicious handmade pasta and very attentive waiters.',
      },
      {
        userId: user1.id,
        storeId: store3.id,
        rating: 4,
        comment: 'High quality sportswear with plenty of sizes available.',
      },
      {
        userId: user3.id,
        storeId: store4.id,
        rating: 5,
        comment: 'Fresh organic produce delivered locally, love the eco packaging.',
      },
      {
        userId: user2.id,
        storeId: store5.id,
        rating: 5,
        comment: 'Cozy study spot with fantastic espresso and rare books.',
      },
    ],
  });
  console.log(`✅ Created initial user ratings`);

  console.log('\n🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
