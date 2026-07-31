import fs from "fs";
import path from "path";
import handlebars from "handlebars";
import { fetchGitHubStats, fetchWakaTimeStats, checkPortfolioStatus, fetchMonkeytypeStats } from "./fetch-stats";
import { generateMonkeytypeSvg } from "./generate-monkeytype";
import config from "../config/config.json";

// Handlebars helper to generate clean ASCII progress bars
handlebars.registerHelper("progressBar", (progress: number) => {
  const totalSlots = 20;
  const filledSlots = Math.round((progress / 100) * totalSlots);
  const emptySlots = totalSlots - filledSlots;
  return "█".repeat(filledSlots) + "░".repeat(emptySlots);
});

async function main() {
  console.log("Fetching metrics...");
  const [github, wakatime, portfolioStatus, monkeytype] = await Promise.all([
    fetchGitHubStats(),
    fetchWakaTimeStats(),
    checkPortfolioStatus(),
    fetchMonkeytypeStats(),
  ]);

  console.log("Generating Monkeytype SVG...");
  generateMonkeytypeSvg(monkeytype);

  const statsData = {
    github,
    wakatime,
    portfolioStatus,
    monkeytype,
    lastUpdated: new Date().toUTCString(),
  };

  // Ensure data folder exists and save snapshot
  const dataDir = path.join(__dirname, "../data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
  fs.writeFileSync(path.join(dataDir, "stats.json"), JSON.stringify(statsData, null, 2));

  console.log("Rendering README.md from template...");
  const templateSource = fs.readFileSync(path.join(__dirname, "../templates/README.hbs"), "utf8");
  const template = handlebars.compile(templateSource);

  const finalMarkdown = template({
    ...config,
    ...statsData,
  });

  fs.writeFileSync(path.join(__dirname, "../README.md"), finalMarkdown);
  console.log("README.md updated successfully!");
}

main().catch((err) => {
  console.error("Failed to generate README:", err);
  process.exit(1);
});
