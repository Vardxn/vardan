import fs from 'fs';
import path from 'path';
import { ProfileStats } from './types';

export function generateMonkeytypeSvg(stats: ProfileStats["monkeytype"]): void {
  // We'll create a sleek, dark-themed SVG card resembling GitHub Readme Stats.
  const svgContent = `
<svg width="400" height="200" viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg">
  <style>
    .header { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: #e2e8f0; }
    .stat-label { font: 400 14px 'Segoe UI', Ubuntu, Sans-Serif; fill: #94a3b8; }
    .stat-value { font: 700 16px 'Segoe UI', Ubuntu, Sans-Serif; fill: #e1bc29; }
    .bg { fill: #0d1117; stroke: #30363d; stroke-width: 1; rx: 6px; }
  </style>

  <rect class="bg" width="398" height="198" x="1" y="1" />

  <text x="25" y="35" class="header">⌨️ Monkeytype Stats</text>

  <!-- Left Column -->
  <text x="25" y="75" class="stat-label">Average WPM:</text>
  <text x="140" y="75" class="stat-value">${stats.wpm}</text>

  <text x="25" y="105" class="stat-label">Highest WPM:</text>
  <text x="140" y="105" class="stat-value">${stats.highestWpm}</text>

  <text x="25" y="135" class="stat-label">Accuracy:</text>
  <text x="140" y="135" class="stat-value">${stats.accuracy}%</text>

  <!-- Right Column -->
  <text x="200" y="75" class="stat-label">Tests Done:</text>
  <text x="310" y="75" class="stat-value">${stats.testsCompleted}</text>

  <text x="200" y="105" class="stat-label">Time Typed:</text>
  <text x="310" y="105" class="stat-value">${stats.timeTypedHrs} hrs</text>
  
  <!-- Mini Progress Bar for visual flair -->
  <rect x="25" y="160" width="350" height="8" rx="4" fill="#30363d" />
  <rect x="25" y="160" width="${350 * (stats.accuracy / 100)}" height="8" rx="4" fill="#e1bc29" />
</svg>
`;

  const assetsDir = path.join(__dirname, '../assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir);
  }

  fs.writeFileSync(path.join(assetsDir, 'monkeytype.svg'), svgContent.trim());
}
