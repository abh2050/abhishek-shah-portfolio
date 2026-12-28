// Draws the heterogeneous-inference latency chart from the pinned benchmark result files.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const base = 'https://raw.githubusercontent.com/abh2050/heterogeneous-llm-inference-on-aws/dbf21da8832c3329d0346479e5c1b139d4130ca0/results/gpu/';
const rows = await Promise.all([
  ['Chat alone', 'NVIDIA L4 GPU', 'mix_0_alone', '#1f5e60'],
  ['Chat with RAG on the same GPU', 'Both workloads share the L4', 'mix_A_allgpu', '#b0704e'],
  ['Chat with RAG routed to the CPU', 'RAG runs on the Xeon pool', 'mix_B_offload', '#1f5e60'],
].map(async ([name, note, file, color]) => {
  const d = await (await fetch(`${base}${file}.json`)).json();
  return { name, note, color, ttft: d.p99_ttft_ms, tps: d.output_throughput };
}));
const X = (ms) => 700 + (Math.log10(ms) - 1) / 3.6 * 900; // 10 ms to about 40 s
const fmt = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);
const ticks = [10, 100, 1000, 10000];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="900" font-family="Inter,Arial,sans-serif"><rect width="1920" height="900" fill="#fff"/>
<text x="90" y="110" font-family="Newsreader,Georgia,serif" font-size="54" fill="#0f1b2a">Moving RAG off the GPU brought the first token back under target</text>
<text x="90" y="165" font-size="27" fill="#4c4745">p99 time to first token for chat, log scale. 24 chat requests per second, with 0.75 RAG requests per second in the lower two runs.</text>
${ticks.map((t) => `<line x1="${X(t)}" x2="${X(t)}" y1="235" y2="740" stroke="#e2dcd2" stroke-width="2"/><text x="${X(t)}" y="782" font-size="25" fill="#4c4745" text-anchor="middle">${fmt(t)}</text>`).join('')}
<line x1="${X(1000)}" x2="${X(1000)}" y1="235" y2="740" stroke="#0f1b2a" stroke-width="3" stroke-dasharray="9 8"/><text x="${X(1000) + 14}" y="262" font-size="25" font-weight="600" fill="#0f1b2a">1 s target</text>
${rows.map((d, i) => { const y = 290 + i * 155; return `<text x="90" y="${y + 40}" font-size="31" font-weight="600" fill="#0f1b2a">${d.name}</text><text x="90" y="${y + 78}" font-size="25" fill="#4c4745">${d.note}</text><rect x="${X(10)}" y="${y}" width="${X(d.ttft) - X(10)}" height="92" rx="6" fill="${d.color}"/><text x="${X(d.ttft) + 20}" y="${y + 61}" font-size="42" font-family="Newsreader,Georgia,serif" fill="#0f1b2a" stroke="#fff" stroke-width="12" paint-order="stroke">${fmt(d.ttft)}</text>`; }).join('')}
<text x="90" y="850" font-size="25" fill="#4c4745">Chat output throughput, top to bottom: ${rows.map((d) => `${Math.round(d.tps).toLocaleString('en-US')} tokens/s`).join(', ')}.</text></svg>`;
await fs.mkdir('assets/generated/figures', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1920, height: 900 } });
await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Newsreader:opsz,wght@6..72,400&display=swap"><body style="margin:0">${svg}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'assets/generated/figures/hetero-latency.png' });
await browser.close();
console.log(rows);
