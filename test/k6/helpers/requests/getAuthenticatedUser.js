import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function consultarUsuarioAutenticado(token) {

    return http.get(
        `${baseUrl}/auth/me`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            tags: {
                endpoint: 'auth_me',
            },
        }
    );
}

export default consultarUsuarioAutenticado;