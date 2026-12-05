import { loadEnv } from "../src/lib/load-env";

async function main() {
  loadEnv();
  const { processDueJobs } = await import("../src/lib/jobs");
  const { prisma } = await import("../src/lib/db");
  const results = await processDueJobs();
  const failed = results.filter((result) => result.status === "FAILED").length;
  console.log(`Processed ${results.length} due job${results.length === 1 ? "" : "s"}. ${failed} failed.`);
  for (const result of results) {
    console.log(`${result.status} ${result.type} ${result.id}${result.error ? ` — ${result.error}` : ""}`);
  }
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
