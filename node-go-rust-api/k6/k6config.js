import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 20,
  duration: '10s',
  summaryTrendStats: ['p(50)', 'p(95)', 'p(99)'],
};

const port = __ENV.PORT || '3000';
const path = __ENV.URL_PATH || '/vowel-async';
const fileName = path.replace(/^\/+/, '').replaceAll('/', '-') || 'root';
const outFile = __ENV.OUT || `results/${fileName}.json`;

export default function () {
  const res = http.get(`http://127.0.0.1:${port}${path}`);
  check(res, {
    'Ok': (r) => r.status === 200 && r.body === '25000000\n',
  });
}

export function handleSummary(data) {
  const reqs = data.metrics.http_reqs?.values || {};
  const dur = data.metrics.http_req_duration?.values || {};
  const failed = data.metrics.http_req_failed?.values || {};
  const checks = data.metrics.checks?.values || {};

  const summary = {
    url: `http://127.0.0.1:${port}${path}`,
    reqs: reqs.count ?? 0,
    rps: Number((reqs.rate ?? 0).toFixed(2)),
    p50_ms: Number((dur['p(50)'] ?? 0).toFixed(2)),
    p95_ms: Number((dur['p(95)'] ?? 0).toFixed(2)),
    p99_ms: Number((dur['p(99)'] ?? 0).toFixed(2)),
    error_rate_pct: Number(((failed.rate ?? 0) * 100).toFixed(2)),
    checks_passed: checks.passes ?? 0,
    checks_failed: checks.fails ?? 0,
  };

  const stdout = [
    '',
    `${summary.url} -> ${outFile}`,
    `  reqs:       ${summary.reqs} (${summary.rps}/s)`,
    `  latency:    p50=${summary.p50_ms}ms  p95=${summary.p95_ms}ms  p99=${summary.p99_ms}ms`,
    `  errors:     ${summary.error_rate_pct}%  (checks: ${summary.checks_passed} ok, ${summary.checks_failed} fail)`,
    '',
  ].join('\n');

  return {
    stdout,
    [outFile]: JSON.stringify(summary, null, 2) + '\n',
  };
}
