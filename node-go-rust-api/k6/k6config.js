import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 20,
  duration: '10s',
  summaryTrendStats: ['avg', 'p(90)', 'p(95)', 'p(99)'],
};

const port = __ENV.PORT || '3000';
const path = __ENV.URL_PATH || '/vowel-async';

export default function () {
  const res = http.get(`http://127.0.0.1:${port}${path}`);
  check(res, {
    'status is 200': (r) => r.status === 200,
  });
}
