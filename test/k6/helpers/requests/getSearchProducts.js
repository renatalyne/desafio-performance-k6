import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function pesquisarProdutos(produto) {

    const search = encodeURIComponent(produto.search);

    return http.get(
        `${baseUrl}/search/products?q=${search}&page=${produto.page}&limit=${produto.limit}`,
        {
            tags: {
                endpoint: 'search_products',
                name: 'GET /search/products',
            },
        }
    );
}

export default pesquisarProdutos;