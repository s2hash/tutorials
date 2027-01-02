import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const resultsDir = join(import.meta.dirname, 'results');
const files = readdirSync(resultsDir)
  .filter((f) => f.endsWith('.json'))
  .sort();

const rows = files.map((file) => {
  const data = JSON.parse(readFileSync(join(resultsDir, file), 'utf8'));
  return {
    test: file.replace(/\.json$/, ''),
    reqs: data.reqs,
    'req/s': data.rps,
    p50: `${(data.p50_ms / 1000).toFixed(2)} s`,
    p95: `${(data.p95_ms / 1000).toFixed(2)} s`,
    p99: `${(data.p99_ms / 1000).toFixed(2)} s`,
    errors: `${data.error_rate_pct}%`,
  };
});

console.table(rows);
