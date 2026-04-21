import { PrismaClient } from "../../src/generated/prisma";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface RoleData {
  name: string;
  description: string;
}

async function seedRoles() {
  console.log("🌱 Seeding roles...");

  // Note: Since we're using a String role field instead of a separate Role model,
  // this script is for documentation purposes only.
  // The roles are defined in the users.json file.

  // Read roles from JSON file
  const rolesFilePath = path.join(__dirname, "../data/roles.json");
  const rolesData: RoleData[] = JSON.parse(
    fs.readFileSync(rolesFilePath, "utf-8"),
  );

  console.log("Available roles:");
  for (const role of rolesData) {
    console.log(`  - ${role.name}: ${role.description}`);
  }

  console.log("✅ Roles loaded from data file!");
}

seedRoles()
  .catch((e) => {
    console.error("❌ Error seeding roles:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
