const API = {
    baseURL: '/api',
    token: null,

    async solicitar(ruta, metodo = 'GET', datos = null) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        const opciones = {
            method: metodo,
            headers
        };

        if (datos !== null) {
            opciones.body = JSON.stringify(datos);
        }

        const respuesta = await fetch(
            this.baseURL + ruta,
            opciones
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.error?.message ||
                'Error de comunicación con el servidor'
            );
        }

        return resultado;
    },

    async login(login, password) {
        const resultado = await this.solicitar(
            '/auth/login',
            'POST',
            { login, password }
        );

        this.token = resultado.token;

        return resultado;
    },

    async logout() {
        await this.solicitar('/auth/logout', 'POST');
        this.token = null;
    },

    async usuarioActual() {
        return this.solicitar('/auth/me');
    },

    async productos() {
        return this.solicitar('/productos?pageSize=100');
    },

    async sucursales() {
        return this.solicitar('/sucursales?pageSize=100');
    },

    async sectores() {
        return this.solicitar('/sectores?pageSize=100');
    },

    async repartidores() {
        return this.solicitar('/repartidores?pageSize=100');
    },

    async clientes() {
        return this.solicitar('/clientes?pageSize=100');
    },

    async crearVenta(datos) {
        return this.solicitar('/ventas', 'POST', datos);
    },

    async crearPedido(datos) {
        return this.solicitar('/pedidos', 'POST', datos);
    },

    async inventario() {
        return this.solicitar('/inventario?pageSize=100');
    },

    async resumen() {
        return this.solicitar('/reportes/resumen');
    },

    async salud() {
        return this.solicitar('/health');
    }
};

window.API = API;