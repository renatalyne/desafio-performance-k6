import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function consultarStatus() {

    return http.get(`${baseUrl}/status`, {
        tags: {
            endpoint: 'status',
        },
    });
}

export default consultarStatus;