function gerarUsuario() {

    const uniqueId = crypto.randomUUID();

    return {
        name: `Usuario K6 ${uniqueId}`,
        email: `usuario_${uniqueId}@teste.com`,
        password: 'Teste@123456',
    };
}

export default gerarUsuario;