import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function consultarEstoqueProduto(id) {

    return http.get(`${baseUrl}/products/${id}/stock`, {
        tags: {
            endpoint: 'product_stock',
            name: 'GET /products/{id}/stock',
        },
    });
}

export default consultarEstoqueProduto;