import { PrismaClient } from "../../src/generated/prisma";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface ProfileData {
  userUuid: string;
  firstName: string;
  lastName: string;
  bio: string;
  country: string;
  city: string;
  visibility: string;
  isVerified: boolean;
}

interface UserData {
  uuid: string;
  username: string;
  email: string;
  role: string;
  isStaff: boolean;
  isEmailVerified: boolean;
}

async function main() {
  console.log("🌱 Starting seed...\n");

  // Clear existing data
  console.log("🗑️  Clearing existing data...");
  await prisma.profile.deleteMany();
  await prisma.session.deleteMany();
  await prisma.oTP.deleteMany();
  await prisma.mFA.deleteMany();
  await prisma.user.deleteMany();
  console.log("✅ Cleared existing data\n");

  // Read users from JSON file
  const usersFilePath = path.join(__dirname, "../data/users.json");
  const usersData: UserData[] = JSON.parse(
    fs.readFileSync(usersFilePath, "utf-8"),
  );

  // Read profiles from JSON file
  const profilesFilePath = path.join(__dirname, "../data/profiles.json");
  const profilesData: ProfileData[] = JSON.parse(
    fs.readFileSync(profilesFilePath, "utf-8"),
  );

  // Map profiles by userUuid for easy lookup
  const profileMap = new Map<string, ProfileData>();
  profilesData.forEach(p => profileMap.set(p.userUuid, p));

  console.log("📦 Creating users and profiles...");

  // Hash password
  const hashedPassword = await bcrypt.hash("password123", 12);

  for (const userInfo of usersData) {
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

    // Get profile for this user
    const profile = profileMap.get(userInfo.uuid);

    if (profile) {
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
    }

    console.log(`✅ Created user: ${userInfo.email} (${userInfo.role})`);
  }

  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📋 Test Credentials (password: password123):");
  usersData.slice(0, 3).forEach(u => {
    console.log(`   ${u.role}: ${u.email}`);
  });
}

main()
  .catch((e) => {
    console.error("❌ Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
