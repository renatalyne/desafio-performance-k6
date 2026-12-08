import { check, sleep } from 'k6';

import consultarStatus from '../helpers/requests/getStatus.js';

export const options = {
    vus: 1,
    duration: '10s',

    thresholds: {
        checks: ['rate==1'],

        'http_req_duration{endpoint:status}': [
            'avg<=400',
        ],

        http_req_failed: ['rate<=0.01'],
    },
};

export default function () {

    const response = consultarStatus();

    check(response, {
        'Status code is 200':
            (r) => r.status === 200,

        'API status is ok':
            (r) => r.status === 200 &&
                r.json('status') === 'ok',
    });

    sleep(1);
}