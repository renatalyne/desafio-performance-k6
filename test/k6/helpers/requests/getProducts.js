import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function listarProdutos(page = 1, limit = 20, search = '') {

    let url = `${baseUrl}/products?page=${page}&limit=${limit}`;

    if (search) {
        url = `${baseUrl}/products?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`;
    }

    return http.get(url, {
        tags: {
            endpoint: search ? 'products_filter' : 'products',
            name: search ? 'GET /products?search' : 'GET /products',
        },
    });
}

export default listarProdutos;