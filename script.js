import http from 'k6/http';
import { sleep, check, group } from 'k6';

const BASE_URL = 'http://homeassistant.local:8123';
const TOKEN = __ENV.HA_TOKEN;

const headers = {
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
  },
};

export const options = {
  stages: [
    { duration: '10s', target: 5000 },
    { duration: '30s', target: 5000 },
    { duration: '10s', target: 0 },
  ],

  thresholds: {
    http_req_duration: ['p(90)<800'],
    http_req_failed:   ['rate<0.03'],
  },
};

export default function () {

  group('Devices API', () => {
    const resStates = http.get(`${BASE_URL}/api/states`, headers);
    check(resStates, {
      'states 200': (r) => r.status === 200,
      'has entities': (r) => JSON.parse(r.body).length > 0,
    });
  });

  sleep(1.5);
}
