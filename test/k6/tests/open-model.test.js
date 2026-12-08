import {
    executarCenarioProdutos,
    options as productsOptions,
} from './products.test.js';

import { openModel } from '../config/load-profiles.js';

export const options = {
    scenarios: {
        open_model: openModel,
    },

    thresholds: {
        ...productsOptions.thresholds,

        dropped_iterations: ['count==0'],
    },
};

export default function () {

    // Modelo aberto sem User Think Time
    executarCenarioProdutos(0);
}