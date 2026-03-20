import { PrismaClient } from "@prisma/client";
import { SALES_QUESTIONS } from "../lib/types";

const prisma = new PrismaClient();

async function main() {
  for (const q of SALES_QUESTIONS) {
    await prisma.salesQuestion.upsert({
      where: { questionId: q.id },
      create: {
        questionId: q.id,
        text: q.text,
        category: q.category,
        isActive: true,
      },
      update: {
        text: q.text,
        category: q.category,
      },
    });
  }
  console.log("Seeded", SALES_QUESTIONS.length, "sales questions.");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
