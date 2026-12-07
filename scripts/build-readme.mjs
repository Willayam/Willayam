// Rebuilds README.md from the experiments list on williamlarsten.com.
// Usage: node scripts/build-readme.mjs [path-or-url-to-experiments.json]
import { readFile, writeFile } from "node:fs/promises";

const site = "https://williamlarsten.com";
const source = process.argv[2] ?? `${site}/experiments.json`;
const groups = ["Mac & iPhone", "In the browser", "3D prints", "Agent tools"];

const experiments = JSON.parse(
  source.startsWith("http")
    ? await (await fetch(source)).text()
    : await readFile(source, "utf8"),
);
if (!Array.isArray(experiments) || experiments.length === 0) {
  throw new Error(`No experiments in ${source}`);
}

const absolute = (href) => (href.startsWith("/") ? site + href : href);
const line = (e) =>
  `- ${e.emoji} **[${e.name}](${absolute(e.href)})**` +
  (e.repo ? ` ([source](${e.repo}))` : "") +
  ` - ${e.description}`;

const order = [...groups, ...new Set(experiments.map((e) => e.group))];
const sections = [...new Set(order)]
  .map((group) => {
    const items = experiments.filter((e) => e.group === group);
    return items.length ? `## ${group}\n\n${items.map(line).join("\n")}` : "";
  })
  .filter(Boolean);

const readme = `# Hi, I'm William 👋

📍 **Stockholm** | 🛠️ **Product lead turned builder**

I take ideas from sketch to live app with AI-assisted development. Everything below is also on [williamlarsten.com/experiments](${site}/experiments), newest first.

${sections.join("\n\n")}

## Elsewhere

[williamlarsten.com](${site}) · [X](https://x.com/wlarsten) · [LinkedIn](https://www.linkedin.com/in/williamlarsten/) · [YouTube](https://www.youtube.com/@WilliamLarsten)
`;

await writeFile(new URL("../README.md", import.meta.url), readme);
console.log(`README.md: ${experiments.length} experiments`);
