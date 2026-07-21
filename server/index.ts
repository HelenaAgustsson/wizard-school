// Minimal Express + TypeScript API server
// npm install express cors @prisma/client
// npm install -D typescript tsx @types/express @types/cors @types/node
// package.json script: "dev": "tsx watch index.ts"
// Add "type": "module" to package.json
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });
import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import { PrismaClient } from "../generated/prisma/index.js";

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "Wizard school API is running", endpoints: ["/api/houses", "/api/students", "/api/spells"] });
});

// Helper: safely turn a query param (string | string[] | undefined) into a single string or undefined
function queryToString(value: unknown): string | undefined {
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : undefined;
  return typeof value === "string" ? value : undefined;
}

// ---------- HOUSES ----------

// GET all houses (with student count)
app.get("/api/houses", async (_req: Request, res: Response) => {
  const houses = await prisma.house.findMany({
    include: { _count: { select: { students: true } } },
    orderBy: { points: "desc" },
  });
  res.json(houses);
});

// GET one house with its students
app.get("/api/houses/:id", async (req: Request, res: Response) => {
  const id = queryToString(req.params.id);
  if (!id) return res.status(400).json({ error: "id is required" });

  const house = await prisma.house.findUnique({
    where: { id },
    include: { students: true },
  });
  if (!house) return res.status(404).json({ error: "House not found" });
  res.json(house);
});

// POST create a house (admin/seed use)
app.post("/api/houses", async (req: Request, res: Response) => {
  const { name, founder } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });

  const house = await prisma.house.create({ data: { name, founder } });
  res.status(201).json(house);
});

// ---------- STUDENTS ----------

// GET all students (optionally filter by house)
app.get("/api/students", async (req: Request, res: Response) => {
  const houseId = queryToString(req.query.houseId);
  const students = await prisma.student.findMany({
    ...(houseId ? { where: { houseId } } : {}),
    include: { house: true },
  });
  res.json(students);
});

// POST enroll a new student (this is your "signup" endpoint —
// swap the plain password handling below for real hashing, e.g. bcrypt,
// before this ever touches real user data)
app.post("/api/students", async (req: Request, res: Response) => {
  const { email, name, passwordHash, houseId } = req.body;
  if (!email || !name || !passwordHash) {
    return res.status(400).json({ error: "email, name, passwordHash are required" });
  }

  const student = await prisma.student.create({
    data: { email, name, passwordHash, houseId },
  });
  res.status(201).json(student);
});

// ---------- SPELLS ----------

// GET all spells (optionally filter by category)
app.get("/api/spells", async (req: Request, res: Response) => {
  const category = queryToString(req.query.category);
  const spells = await prisma.spell.findMany({
    ...(category ? { where: { category } } : {}),
    orderBy: { difficulty: "asc" },
  });
  res.json(spells);
});

// POST a student learns a spell
app.post("/api/students/:studentId/spells/:spellId", async (req: Request, res: Response) => {
  const studentId = queryToString(req.params.studentId);
  const spellId = queryToString(req.params.spellId);
  if (!studentId || !spellId) {
    return res.status(400).json({ error: "studentId and spellId are required" });
  }

  const cast = await prisma.spellCast.create({
    data: { studentId, spellId },
  });
  res.status(201).json(cast);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
