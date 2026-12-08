import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import exec from 'k6/execution';

import listarProdutos from '../helpers/requests/getProducts.js';
import consultarProdutoPorId from '../helpers/requests/getProductById.js';
import consultarEstoqueProduto from '../helpers/requests/getProductStock.js';
import pesquisarProdutos from '../helpers/requests/getSearchProducts.js';

import { registrarMetricas } from '../helpers/metrics.js';

// Data Driven Testing
const produtos = new SharedArray('Massa de produtos', function () {
    return JSON.parse(open('../fixtures/products.json'));
});

export const options = {
    vus: 1,
    duration: '30s',

    thresholds: {
        checks: ['rate==1'],

        // Tempo médio das requisições
        'http_req_duration{endpoint:products}': ['avg<=400'],
        'http_req_duration{endpoint:products_filter}': ['avg<=400'],
        'http_req_duration{endpoint:product_by_id}': ['avg<=400'],
        'http_req_duration{endpoint:product_stock}': ['avg<=400'],
        'http_req_duration{endpoint:search_products}': ['avg<=400'],

        // Taxa de erros da aplicação
        'application_errors{endpoint:products}': ['rate<=0.01'],
        'application_errors{endpoint:products_filter}': ['rate<=0.01'],
        'application_errors{endpoint:product_by_id}': ['rate<=0.01'],
        'application_errors{endpoint:product_stock}': ['rate<=0.01'],
        'application_errors{endpoint:search_products}': ['rate<=0.01'],

        // Métricas customizadas de duração
        'endpoint_duration{endpoint:products}': ['avg<=400'],
        'endpoint_duration{endpoint:products_filter}': ['avg<=400'],
        'endpoint_duration{endpoint:product_by_id}': ['avg<=400'],
        'endpoint_duration{endpoint:product_stock}': ['avg<=400'],
        'endpoint_duration{endpoint:search_products}': ['avg<=400'],

        client_errors: ['rate==0'],
        transport_errors: ['rate==0'],
    },
};

export function executarCenarioProdutos(thinkTime = 1) {

    const index = exec.scenario.iterationInTest % produtos.length;
    const produto = produtos[index];

    // Listagem de produtos
    const listResponse = listarProdutos(
        produto.page,
        produto.limit
    );

    registrarMetricas(listResponse, 'products');

    check(listResponse, {
        'Listagem retornou status 200':
            (r) => r.status === 200,

        'Listagem retornou produtos':
            (r) => r.status === 200 &&
                Array.isArray(r.json('items')) &&
                r.json('items').length > 0,
    });

    // Filtragem de produtos
    const filterResponse = listarProdutos(
        produto.page,
        produto.limit,
        produto.search
    );

    registrarMetricas(filterResponse, 'products_filter');

    check(filterResponse, {
        'Filtro retornou status 200':
            (r) => r.status === 200,

        'Filtro retornou produtos':
            (r) => r.status === 200 &&
                Array.isArray(r.json('items')) &&
                r.json('items').length > 0,
    });

    // Consulta de produto por ID
    const productResponse = consultarProdutoPorId(produto.id);

    registrarMetricas(productResponse, 'product_by_id');

    check(productResponse, {
        'Consulta de produto retornou status 200':
            (r) => r.status === 200,

        'Produto retornado possui o ID esperado':
            (r) => r.status === 200 &&
                r.json('id') === produto.id,
    });

    // Consulta de estoque
    const stockResponse = consultarEstoqueProduto(produto.id);

    registrarMetricas(stockResponse, 'product_stock');

    check(stockResponse, {
        'Consulta de estoque retornou status 200':
            (r) => r.status === 200,
    });

    // Pesquisa de produtos
    const searchResponse = pesquisarProdutos(produto);

    registrarMetricas(searchResponse, 'search_products');

    check(searchResponse, {
        'Pesquisa retornou status 200':
            (r) => r.status === 200,
    });

    // User Think Time
    if (thinkTime > 0) {
        sleep(thinkTime);
    }
}

export default function () {
    executarCenarioProdutos(1);
}