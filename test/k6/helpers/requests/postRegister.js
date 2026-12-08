import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function cadastrarUsuario(usuario) {

    return http.post(
        `${baseUrl}/auth/register`,
        JSON.stringify(usuario),
        {
            headers: {
                'Content-Type': 'application/json',
            },
            tags: {
                endpoint: 'register',
            },
        }
    );
}

export default cadastrarUsuario;