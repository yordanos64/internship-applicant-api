import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed Admin User
  const adminEmail = 'admin@infnova.tech';
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('AdminPassword123!', 10);
    const admin = await prisma.admin.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
      },
    });
    console.log(`Created default admin: ${admin.email}`);
  } else {
    console.log(`Admin ${adminEmail} already exists.`);
  }

  // 2. Seed Sample Applicants
  const sampleApplicants = [
    {
      name: 'Abebe Bikila',
      email: 'abebe.bikila@example.com',
      track: 'Backend Development',
      status: 'Pending',
      notes: 'Strong knowledge of Node.js and TypeScript.',
    },
    {
      name: 'Bethlehem Tadesse',
      email: 'bethlehem.tadesse@example.com',
      track: 'Frontend Development',
      status: 'Shortlisted',
      notes: 'Impressive React portfolio and UI design awareness.',
    },
    {
      name: 'Chala Gemeda',
      email: 'chala.gemeda@example.com',
      track: 'Mobile Development',
      status: 'Accepted',
      notes: 'Flutter expert with 2 published app projects.',
    },
    {
      name: 'Danait Berhe',
      email: 'danait.berhe@example.com',
      track: 'UI/UX Design',
      status: 'Rejected',
      notes: 'Figma skills are adequate, but portfolio lacks responsive mobile screens.',
    },
    {
      name: 'Ermias Alemu',
      email: 'ermias.alemu@example.com',
      track: 'Data Analytics',
      status: 'Pending',
      notes: 'Proficient in Python, Pandas, and SQL queries.',
    },
    {
      name: 'Fikru Haile',
      email: 'fikru.haile@example.com',
      track: 'Backend Development',
      status: 'Shortlisted',
      notes: 'Experience with NestJS and Prisma ORM.',
    },
  ];

  for (const applicantData of sampleApplicants) {
    const existing = await prisma.applicant.findUnique({
      where: { email: applicantData.email },
    });

    if (!existing) {
      await prisma.applicant.create({
        data: applicantData,
      });
      console.log(`Created sample applicant: ${applicantData.name} (${applicantData.track})`);
    }
  }

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
