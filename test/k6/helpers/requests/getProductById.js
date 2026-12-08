import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function consultarProdutoPorId(id) {

    return http.get(`${baseUrl}/products/${id}`, {
        tags: {
            endpoint: 'product_by_id',
            name: 'GET /products/{id}',
        },
    });
}

export default consultarProdutoPorId;