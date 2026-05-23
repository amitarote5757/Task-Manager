// Script to check database contents
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
  console.log('Checking database contents...\n');

  try {
    // Count users
    const userCount = await prisma.user.count();
    console.log(`📊 Total users in database: ${userCount}\n`);

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
      orderBy: {
        role: 'asc',
      },
    });

    if (users.length === 0) {
      console.log('❌ No users found in database!\n');
      console.log('Run: node create-test-users.js\n');
      return;
    }

    console.log('👥 Users in database:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email                     | Role       | Status   | Name');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    users.forEach(user => {
      console.log(
        `${user.email.padEnd(25)} | ${user.role.padEnd(10)} | ${user.status.padEnd(8)} | ${user.name}`
      );
    });
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Check other tables
    const attendanceCount = await prisma.attendance.count();
    const taskTemplateCount = await prisma.taskTemplate.count();
    const taskAssignmentCount = await prisma.taskAssignment.count();
    const projectCount = await prisma.project.count();

    console.log('📈 Other tables:');
    console.log(`   - Attendance records: ${attendanceCount}`);
    console.log(`   - Projects: ${projectCount}`);
    console.log(`   - Task templates: ${taskTemplateCount}`);
    console.log(`   - Task assignments: ${taskAssignmentCount}\n`);

    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database connection is working!\n');

  } catch (error) {
    console.error('❌ Database error:', error.message);
    console.error('\nFull error:', error);
  }
}

checkDatabase()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
