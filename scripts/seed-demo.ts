/**
 * Seeds demo transcripts and runs OpenAI analysis for each.
 * Requires: OPENAI_API_KEY, DATABASE_URL, and `npx prisma db push` already applied.
 *
 * Run from project root:
 *   npx tsx scripts/seed-demo.ts
 */

import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

import { PrismaClient } from "@prisma/client";
import { analyzeCallTranscript } from "../lib/openai";

const prisma = new PrismaClient();

const demos: { agentName: string; fileName: string; rawText: string }[] = [
  {
    agentName: "Sarah Johnson",
    fileName: "demo-sarah-high.txt",
    rawText: `
Agent: Thanks for joining today — are you remodeling the entire kitchen or focusing on cabinets only?
Customer: Full remodel, cabinets are the biggest line item.
Agent: Great. Is this for your primary home or a rental?
Customer: Primary home in Oakridge.
Agent: About how big is the kitchen — layout or rough square footage?
Customer: Around 12 by 14, galley opening to dining.
Agent: Are you keeping the same layout or redesigning?
Customer: We want to widen the entry and move the fridge.
Agent: Do you prefer Shaker, flat panel, or a more traditional door style?
Customer: Shaker, clean lines.
Agent: Any color or finish in mind?
Customer: White painted, matte.
Agent: What budget range are you targeting for cabinets?
Customer: Fifteen to twenty thousand if quality is there.
Agent: Would you like to schedule a design consult to review 3D options?
Customer: Yes, next Tuesday works.
Agent: Any thoughts on the proposal we emailed last week?
Customer: We liked the island option.
Agent: Are you comparing quotes from other companies?
Customer: We have one other bid.
Agent: What materials are they specifying?
Customer: Mostly particle board boxes.
Agent: Want help reviewing that quote side by side?
Customer: That would help.
Agent: Any concerns on pricing or materials?
Customer: Just warranty length.
Agent: Interested in soft-close drawers and pantry organizers?
Customer: Definitely soft-close.
Agent: Any concerns about delivery or install timelines?
Customer: We need install before Thanksgiving.
`.trim(),
  },
  {
    agentName: "Mike Chen",
    fileName: "demo-mike-mid.txt",
    rawText: `
Agent: Hi, are you replacing all cabinets or just some?
Customer: Mostly the lowers.
Agent: Is this your main home?
Customer: Yes.
Agent: Rough kitchen size?
Customer: Medium L-shape.
Agent: Preferred cabinet style?
Customer: Flat panel, gray.
Agent: Favorite color?
Customer: Gray stain.
Agent: Want to book a design meeting?
Customer: Maybe next week.
Agent: Thoughts on our design?
Customer: Still thinking.
`.trim(),
  },
  {
    agentName: "Tom Williams",
    fileName: "demo-tom-low.txt",
    rawText: `
Agent: Are you remodeling the kitchen?
Customer: Yes.
Agent: Is it your primary home?
Customer: Yes.
Agent: How big is the space?
Customer: Not huge.
Agent: Keeping layout?
Customer: Probably.
Agent: Here is our price for cabinets installed.
Customer: That feels high.
`.trim(),
  },
  {
    agentName: "Priya Patel",
    fileName: "demo-priya.txt",
    rawText: `
Agent: Entire kitchen remodel or cabinet swap?
Customer: Cabinets and counters.
Agent: Primary or rental?
Customer: Primary.
Agent: Layout dimensions?
Customer: 10x12 U-shape.
Agent: Same footprint or redesign?
Customer: Same footprint.
Agent: Style preference?
Customer: Traditional raised panel.
Agent: Finish?
Customer: Cherry stain.
Agent: Budget for cabinets?
Customer: Up to 25k.
Agent: Schedule a consult?
Customer: Thursday afternoon.
Agent: Comparing bids?
Customer: Two others.
Agent: Materials in other bids?
Customer: Plywood boxes, MDF doors.
Agent: Concerns on install timing?
Customer: Need June completion.
`.trim(),
  },
  {
    agentName: "Alex Rivera",
    fileName: "demo-alex.txt",
    rawText: `
Agent: Remodel scope — full kitchen or cabinets?
Customer: Cabinets only.
Agent: Home type?
Customer: Condo rental.
Agent: Kitchen layout?
Customer: One wall + island.
Agent: Layout changes?
Customer: No.
Agent: Style?
Customer: Slim Shaker.
Agent: Color?
Customer: Navy base, white uppers.
Agent: Budget band?
Customer: 12-14k.
Agent: Book design review?
Customer: Yes online Friday.
Agent: Proposal feedback?
Customer: Like the pantry.
Agent: Other quotes?
Customer: Yes big box store.
Agent: Want competitor review help?
Customer: Sure.
Agent: Pricing concerns?
Customer: Lead times.
Agent: Add-ons like organizers?
Customer: Lazy susan.
Agent: Delivery worries?
Customer: Need 6-week turnaround.
`.trim(),
  },
  {
    agentName: "Jordan Lee",
    fileName: "demo-jordan.txt",
    rawText: `
Agent: Cabinets only or full remodel?
Customer: Full remodel.
Agent: Primary home?
Customer: Yes.
Agent: Approximate size?
Customer: Large open plan.
Agent: Keeping layout?
Customer: Moving sink to window wall.
Agent: Preferred door style?
Customer: Mixed Shaker and glass uppers.
Agent: Finish colors?
Customer: Two-tone white and green.
Agent: Target cabinet budget?
Customer: 30-35k.
Agent: Schedule showroom visit?
Customer: This Saturday.
Agent: Thoughts on shared mood board?
Customer: Love the hardware picks.
Agent: Shopping other companies?
Customer: One boutique shop.
Agent: Their materials?
Customer: Full custom hardwood.
Agent: Concerns?
Customer: Price vs value.
Agent: Soft-close and inserts?
Customer: Yes for drawers.
Agent: Install timeline concerns?
Customer: Coordinating with GC.
`.trim(),
  },
  {
    agentName: "Casey Morgan",
    fileName: "demo-casey.txt",
    rawText: `
Agent: Are we doing whole kitchen or cabinets?
Customer: Whole kitchen.
Agent: Primary residence?
Customer: Yes.
Agent: Kitchen size or layout notes?
Customer: 14x16 with peninsula.
Agent: Layout redesign?
Customer: Removing peninsula for island.
Agent: Cabinet style preference?
Customer: Transitional slab.
Agent: Color or finish?
Customer: Light oak look.
Agent: Budget range for cabinets?
Customer: Near 18k.
Agent: Want a consultation to review designs?
Customer: Virtual is fine Monday.
Agent: Feedback on first draft?
Customer: Need more pantry storage.
Agent: Comparing quotes?
Customer: Not yet.
Agent: Worried about materials or price?
Customer: Durability of finishes.
Agent: Interested in upgrades like soft-close?
Customer: Standard soft-close is ok.
Agent: Delivery or install concerns?
Customer: Need alignment with floor install.
`.trim(),
  },
];

async function main() {
  const hasKey =
    (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes("your_openai")) ||
    Boolean(process.env.OPENAI_API_KEYS?.trim());
  if (!hasKey) {
    console.error("Set OPENAI_API_KEY or OPENAI_API_KEYS in the environment (e.g. .env.local).");
    process.exit(1);
  }

  for (const d of demos) {
    const created = await prisma.callTranscript.create({
      data: {
        fileName: d.fileName,
        rawText: d.rawText,
        agentName: d.agentName,
        customerName: "Demo Customer",
        callDuration: 15,
      },
    });

    const result = await analyzeCallTranscript(created.rawText, created.agentName ?? "Rep");
    await prisma.callAnalysis.create({
      data: {
        transcriptId: created.id,
        overallScore: result.overallScore,
        questionsDetected: result.questionsAnalysis.map((q) => ({
          questionId: q.questionId,
          asked: q.detected,
          confidence: q.confidence,
          excerpt: q.excerpt,
          category: q.category,
        })),
        questionsAsked: result.questionsAnalysis.filter((q) => q.detected).map((q) => q.questionId),
        questionsMissed: result.questionsAnalysis.filter((q) => !q.detected).map((q) => q.questionId),
        sentimentScore: result.sentimentScore,
        sentimentLabel: result.sentimentLabel,
        customerEngagement: result.customerEngagement,
        keyTopics: result.keyTopics,
        coachingTips: result.coachingTips,
        callSummary: result.callSummary,
      },
    });
    console.log("Seeded + analyzed:", d.agentName, created.id);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
