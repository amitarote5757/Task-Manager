// Script to create test users for all roles
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createTestUsers() {
  console.log('Creating test users...\n');

  const users = [
    {
      name: 'Admin User',
      email: 'admin@ethara.ai',
      password: 'admin123',
      role: 'ADMIN',
    },
    {
      name: 'HR Manager',
      email: 'hr@ethara.ai',
      password: 'hr123456',
      role: 'HR',
    },
    {
      name: 'Quality Lead',
      email: 'ql@ethara.ai',
      password: 'ql123456',
      role: 'QL',
    },
    {
      name: 'Test Intern',
      email: 'intern@ethara.ai',
      password: 'intern123',
      role: 'INTERN',
    },
  ];

  for (const userData of users) {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`❌ User ${userData.email} already exists. Skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          status: 'APPROVED', // All test users are pre-approved
        },
      });

      console.log(`✅ Created ${userData.role}: ${userData.email}`);
      console.log(`   Password: ${userData.password}`);
      console.log(`   Name: ${userData.name}\n`);
    } catch (error) {
      console.error(`❌ Error creating ${userData.email}:`, error.message);
    }
  }

  console.log('\n🎉 Test users creation complete!');
  console.log('\nYou can now login with:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 ADMIN:  admin@ethara.ai  / admin123');
  console.log('👔 HR:     hr@ethara.ai     / hr123456');
  console.log('⭐ QL:     ql@ethara.ai     / ql123456');
  console.log('🎓 INTERN: intern@ethara.ai / intern123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

createTestUsers()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
