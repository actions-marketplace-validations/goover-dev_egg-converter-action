import fs from 'fs';
import path from 'path';
import { parsePelicanEgg, toCalagopus, toPterodactyl } from './convert.mjs';

const IGNORE_DIRS = new Set(['.git', '.github', 'node_modules', '_scripts', '_alt', 'converted-eggs']);

function walkYamlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkYamlFiles(fullPath));
    } else if (/\.ya?ml$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function targetFilename(srcFileName, target) {
  const stem = srcFileName
    .replace(/\.ya?ml$/i, '')
    .replace(/^pelican-egg-/i, '')
    .replace(/^egg-pelican-/i, '')
    .replace(/^egg-/i, '');
  if (target === 'pterodactyl') return `pterodactyl-egg-${stem}.json`;
  if (target === 'calagopus') return `calagopus-egg-${stem}.json`;
  return `${target}-egg-${stem}.json`;
}

function setOutput(name, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  if (outFile) {
    fs.appendFileSync(outFile, `${name}=${value}\n`, 'utf8');
  }
}

function main() {
  const sourceDir = path.resolve(process.env.INPUT_SOURCE_DIR || '.');
  const targets = (process.env.INPUT_TARGETS || 'pterodactyl,calagopus')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const outputMode = (process.env.INPUT_OUTPUT_MODE || 'alongside').trim().toLowerCase();
  const outputDir = path.resolve(process.env.INPUT_OUTPUT_DIR || 'converted-eggs');
  const rawBaseUrl = (process.env.INPUT_RAW_BASE_URL || '').replace(/\/+$/, '');

  const yamlFiles = walkYamlFiles(sourceDir);
  let sourceCount = 0;
  let convertedCount = 0;
  const rows = [];

  for (const filePath of yamlFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    let egg;
    try {
      egg = parsePelicanEgg(content);
    } catch (err) {
      console.warn(`Skipping invalid YAML ${filePath}: ${err.message}`);
      continue;
    }
    if (!egg) continue;

    sourceCount++;
    const relDir = path.relative(sourceDir, path.dirname(filePath));
    const srcName = path.basename(filePath);
    const produced = [];

    for (const target of targets) {
      const outName = targetFilename(srcName, target);
      const outPath =
        outputMode === 'directory'
          ? path.join(outputDir, target, relDir, outName)
          : path.join(path.dirname(filePath), outName);

      const relFromRepo = path.relative(sourceDir, outPath).split(path.sep).join('/');
      const updateUrl = rawBaseUrl ? `${rawBaseUrl}/${relFromRepo}` : null;

      let converted;
      if (target === 'pterodactyl') {
        converted = toPterodactyl(egg, { updateUrl });
      } else if (target === 'calagopus') {
        converted = toCalagopus(egg, { updateUrl });
      } else {
        console.warn(`Unsupported target format: ${target}`);
        continue;
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, `${JSON.stringify(converted, null, 4)}\n`, 'utf8');
      convertedCount++;
      produced.push(outName);
    }

    rows.push(`| ${egg.name} | \`${path.relative(sourceDir, filePath).split(path.sep).join('/')}\` | ${produced.map((p) => `\`${p}\``).join(', ')} |`);
  }

  console.log(`Processed ${sourceCount} Pelican eggs -> wrote ${convertedCount} converted files.`);
  setOutput('source_count', sourceCount);
  setOutput('converted_count', convertedCount);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const summary = [
      '## Egg Converter Summary',
      '',
      `- **Pelican source eggs:** ${sourceCount}`,
      `- **Converted files written:** ${convertedCount}`,
      `- **Targets:** ${targets.join(', ')}`,
      '',
      '| Egg | Source | Generated |',
      '| :--- | :--- | :--- |',
      ...rows,
      '',
    ].join('\n');
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary, 'utf8');
  }
}

main();
