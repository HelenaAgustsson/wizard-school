// prisma/seed.ts
// Run with: npx ts-node prisma/seed.ts
//
// Note: names below are original (not the trademarked Hogwarts/house names)
// so this is safe to make public later without a rebrand. Swap them for
// whatever you like — this is just enough to get real data into your tables.

import { PrismaClient } from "../generated/prisma/index.js";
const prisma = new PrismaClient();

async function main() {
  // clear existing data first so this script is safe to re-run
  await prisma.spellCast.deleteMany();
  await prisma.student.deleteMany();
  await prisma.spell.deleteMany();
  await prisma.house.deleteMany();

  const houses = await Promise.all([
    prisma.house.create({
      data: { name: "Emberfall", founder: "Aldric Emberfall", points: 120 },
    }),
    prisma.house.create({
      data: { name: "Thornwick", founder: "Yselda Thornwick", points: 95 },
    }),
    prisma.house.create({
      data: { name: "Duskmoor", founder: "Corvin Duskmoor", points: 80 },
    }),
    prisma.house.create({
      data: { name: "Brightwater", founder: "Selwyn Brightwater", points: 110 },
    }),
  ]);

  const spells = await Promise.all([
    prisma.spell.create({
      data: { name: "Flicker Light", category: "Charm", difficulty: 1, description: "Conjures a small glowing orb." },
    }),
    prisma.spell.create({
      data: { name: "Ward of Thorns", category: "Defense", difficulty: 3, description: "Raises a temporary barrier of thorned vines." },
    }),
    prisma.spell.create({
      data: { name: "Featherstep", category: "Charm", difficulty: 2, description: "Slows a fall to a gentle drift." },
    }),
    prisma.spell.create({
      data: { name: "Mind's Mirror", category: "Divination", difficulty: 4, description: "Reveals a fragment of the caster's true intent to others." },
    }),
    prisma.spell.create({
      data: { name: "Stoneshift", category: "Transfiguration", difficulty: 5, description: "Reshapes solid stone into a new form." },
    }),
  ]);

  const students = await Promise.all([
    prisma.student.create({
      data: {
        email: "alice@example.com",
        passwordHash: "placeholder-hash-1",
        name: "Alice Component",
        yearLevel: 3,
        houseId: houses[0].id,
      },
    }),
    prisma.student.create({
      data: {
        email: "ben@example.com",
        passwordHash: "placeholder-hash-2",
        name: "Ben Router",
        yearLevel: 2,
        houseId: houses[1].id,
      },
    }),
    prisma.student.create({
      data: {
        email: "cara@example.com",
        passwordHash: "placeholder-hash-3",
        name: "Cara Fetch",
        yearLevel: 4,
        houseId: houses[0].id,
      },
    }),
  ]);

  // give Alice a couple of learned spells
  await prisma.spellCast.create({
    data: { studentId: students[0].id, spellId: spells[0].id, masteryLevel: 3 },
  });
  await prisma.spellCast.create({
    data: { studentId: students[0].id, spellId: spells[1].id, masteryLevel: 1 },
  });

  console.log("Seed complete:", {
    houses: houses.length,
    spells: spells.length,
    students: students.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });