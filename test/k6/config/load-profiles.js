
export const closedModel = {
    executor: 'ramping-vus',

    startVUs: 0,

    stages: [
        { duration: '30s', target: 5 },
        { duration: '30s', target: 20 },
        { duration: '90s', target: 20 },
        { duration: '30s', target: 0 },
    ],

    gracefulRampDown: '10s',
};

export const openModel = {
    executor: 'ramping-arrival-rate',

    startRate: 2,
    timeUnit: '1s',

    preAllocatedVUs: 70,
    maxVUs: 100,

    stages: [
        { duration: '30s', target: 5 },
        { duration: '30s', target: 10 },
        { duration: '30s', target: 15 },
        { duration: '60s', target: 15 },
        { duration: '30s', target: 0 },
    ],

    gracefulStop: '30s',
};
