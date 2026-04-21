import { PrismaClient } from "../../src/generated/prisma";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface UserData {
  uuid: string;
  username: string;
  email: string;
  role: string;
  isStaff: boolean;
  isEmailVerified: boolean;
  profile: {
    firstName: string;
    lastName: string;
    bio: string;
    country: string;
    city: string;
    visibility: string;
    isVerified: boolean;
  };
}

async function seedUsers() {
  console.log("🌱 Seeding users...");

  // Read users from JSON file
  const usersFilePath = path.join(__dirname, "../data/users.json");
  const usersData: UserData[] = JSON.parse(
    fs.readFileSync(usersFilePath, "utf-8"),
  );

  // Hash password
  const hashedPassword = await bcrypt.hash("password123", 12);

  for (const userData of usersData) {
    const { profile, ...userInfo } = userData;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userInfo.email },
    });

    if (existingUser) {
      console.log(`⏭️  Skipping user: ${userInfo.email} (already exists)`);
      continue;
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        uuid: userInfo.uuid,
        username: userInfo.username,
        email: userInfo.email,
        passwordHash: hashedPassword,
        role: userInfo.role,
        status: "Active",
        isStaff: userInfo.isStaff,
        isActive: true,
        isEmailVerified: userInfo.isEmailVerified,
      },
    });

    // Create profile
    await prisma.profile.create({
      data: {
        userId: user.id,
        firstName: profile.firstName,
        lastName: profile.lastName,
        bio: profile.bio,
        country: profile.country,
        city: profile.city,
        visibility: profile.visibility,
        isVerified: profile.isVerified,
      },
    });

    console.log(`✅ Created user: ${userInfo.email}`);
  }

  console.log("✅ Users seeded successfully!");
}

seedUsers()
  .catch((e) => {
    console.error("❌ Error seeding users:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
