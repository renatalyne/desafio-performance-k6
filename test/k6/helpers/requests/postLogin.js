import http from 'k6/http';
import { baseUrl } from '../../config/environment.js';

function realizarLogin(email, senha) {

    return http.post(
        `${baseUrl}/auth/login`,
        JSON.stringify({
            email: email,
            password: senha,
        }),
        {
            headers: {
                'Content-Type': 'application/json',
            },
            tags: {
                endpoint: 'login',
            },
        }
    );
}

export default realizarLogin;