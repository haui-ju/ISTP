# Lexia API

## Requisitos

Para poder ejecutar este proyecto, necesitarás tener instalado lo siguiente:

- [Node.js](https://nodejs.org/) (versión 18 o superior)
- [pnpm](https://pnpm.io/) (o el gestor de paquetes de tu elección)
- Una cuenta de [Cloudflare](https://www.cloudflare.com/)
- Una instancia de [PostgreSQL](https://www.postgresql.org/) corriendo localmente.

## Instalación

1.  Clona este repositorio:
    ```bash
    git clone <URL-del-repositorio>
    ```
2.  Navega al directorio del proyecto:
    ```bash
    cd apigateway
    ```
3.  Instala las dependencias:
    ```bash
    pnpm install
    ```

## Despliegue

Para desplegar el worker a tu cuenta de Cloudflare, ejecuta el siguiente comando:

```bash
pnpm run worker:deploy
```
