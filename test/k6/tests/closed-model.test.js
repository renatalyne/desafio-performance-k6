import {
    executarCenarioProdutos,
    options as productsOptions,
} from './products.test.js';

import { closedModel } from '../config/load-profiles.js';

export const options = {
    scenarios: {
        closed_model: closedModel,
    },

    thresholds: productsOptions.thresholds,
};

export default function () {

    // Modelo fechado com User Think Time
    executarCenarioProdutos(1);
}