// src/lib/prisma.ts
import { PrismaClient } from "@/generated/prisma";

declare global {
  // Avoid multiple instances during hot reload
  var prisma: PrismaClient | undefined;
}

export const prisma =
  global.prisma ||
  new PrismaClient({
    log: [],
  });

if (process.env.NODE_ENV !== "production") global.prisma = prisma;
