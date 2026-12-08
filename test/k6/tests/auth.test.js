import { check, sleep } from 'k6';

import cadastrarUsuario from '../helpers/requests/postRegister.js';
import realizarLogin from '../helpers/requests/postLogin.js';
import consultarUsuarioAutenticado from '../helpers/requests/getAuthenticatedUser.js';
import gerarUsuario from '../helpers/dataGenerator.js';

export const options = {
    vus: 1,
    duration: '10s',

    thresholds: {
        checks: ['rate==1'],

        'http_req_duration{endpoint:register}': [
            'avg<=400',
        ],

        'http_req_duration{endpoint:login}': [
            'avg<=400',
        ],

        'http_req_duration{endpoint:auth_me}': [
            'avg<=400',
        ],

        http_req_failed: ['rate<=0.01'],
    },
};

export function setup() {

    const usuario = gerarUsuario();

    const registerResponse = cadastrarUsuario(usuario);

    const cadastroSucesso = check(registerResponse, {
        'Cadastro realizado com sucesso':
            (r) => r.status === 201,
    });

    if (!cadastroSucesso) {
        throw new Error('Falha ao cadastrar usuario');
    }

    const loginResponse = realizarLogin(
        usuario.email,
        usuario.password
    );

    const loginSucesso = check(loginResponse, {
        'Login realizado com sucesso':
            (r) => r.status === 200,
    });

    if (!loginSucesso) {
        throw new Error('Falha ao realizar login');
    }

    const token = loginResponse.json('token');

    const tokenValido = check(token, {
        'Token gerado com sucesso':
            (t) => typeof t === 'string' && t.length > 0,
    });

    if (!tokenValido) {
        throw new Error('Token nao encontrado');
    }

    return {
        token: token,
        email: usuario.email,
    };
}

export default function (data) {

    const response = consultarUsuarioAutenticado(
        data.token
    );

    check(response, {
        'Consulta autenticada com sucesso':
            (r) => r.status === 200,
    });

    sleep(1);
}