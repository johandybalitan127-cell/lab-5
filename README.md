# Lab 5: Notas + IA

API REST desarrollada con Express para administrar notas en memoria y consultar DeepSeek mediante su API compatible con chat completions. La documentación interactiva está disponible con Swagger UI.

## Tecnologías

- Node.js 20 o superior y JavaScript CommonJS
- Express
- API de DeepSeek usando `fetch` integrado en Node.js 20+
- dotenv
- Zod
- swagger-jsdoc y swagger-ui-express
- Nodemon para desarrollo

## Requisitos previos

- Node.js 20+ y npm
- Una API key de DeepSeek para probar los endpoints de IA

## Instalación y configuración

Desde una terminal abierta en la carpeta `lab5-api`:

```bash
npm install
```

Copia `.env.example` como `.env` y agrega tu clave:

```env
DEEPSEEK_API_KEY=tu_clave_de_deepseek
DEEPSEEK_MODEL=deepseek-chat
PORT=3000
```

Obtén una API key desde la plataforma oficial de DeepSeek: [platform.deepseek.com](https://platform.deepseek.com/). No incluyas comillas ni espacios alrededor de los valores. El archivo `.env` está excluido de Git; conserva la clave únicamente en tu equipo y no la compartas.

Si una clave se compartió en un chat, captura o repositorio, revócala y genera una nueva antes de usarla.

## Iniciar el servidor

Modo desarrollo con reinicio automático:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

Servidor: <http://localhost:3000>  
Swagger UI: <http://localhost:3000/api-docs>

Las notas se conservan únicamente en memoria y se pierden al reiniciar el proceso.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/notas` | Listar todas las notas |
| GET | `/api/notas/{id}` | Consultar una nota |
| POST | `/api/notas` | Crear una nota |
| DELETE | `/api/notas/{id}` | Eliminar una nota |
| POST | `/api/ia/preguntar` | Preguntar a DeepSeek |
| POST | `/api/notas/{id}/resumen` | Resumir una nota con DeepSeek |

### Ejemplos de cuerpos JSON

Crear una nota (`POST /api/notas`):

```json
{
  "titulo": "Aprender Express",
  "contenido": "Express es un framework de Node.js para crear aplicaciones web y APIs."
}
```

Preguntar a DeepSeek (`POST /api/ia/preguntar`):

```json
{
  "pregunta": "¿Qué es REST?"
}
```

Las rutas de consulta, eliminación y resumen reciben el identificador en la URL; el resumen no requiere body.

## Prueba desde Swagger

1. Inicia el servidor y abre <http://localhost:3000/api-docs>.
2. Expande un endpoint, selecciona **Try it out**, completa los datos y pulsa **Execute**.
3. Crea dos notas con `POST /api/notas` y consulta la lista y una nota individual.
4. Elimina una nota con `DELETE /api/notas/{id}`.
5. Prueba `POST /api/ia/preguntar` con `{"pregunta":"¿Qué es REST?"}`. La respuesta incluye el consumo real de tokens de DeepSeek.
6. Crea una nota con contenido y ejecuta `POST /api/notas/{id}/resumen`.
7. Envía `{}` a `POST /api/notas` o `POST /api/ia/preguntar` para observar el error 400.
8. Consulta un ID inexistente para observar el error 404.
9. Para comprobar la gestión de credenciales inválidas, usa temporalmente una clave no válida en `.env` y reinicia el servidor. La respuesta no incluye la clave ni el mensaje interno de DeepSeek. Después restaura tu clave válida. Nunca publiques la clave usada.

Los endpoints de IA requieren una clave válida y conectividad con DeepSeek; la API no simula ni inventa sus respuestas.

## Seguridad de la API key

- La clave se lee exclusivamente desde `DEEPSEEK_API_KEY` en el backend.
- No se devuelve en las respuestas HTTP y los errores externos se sustituyen por mensajes genéricos.
- `.env` está ignorado por Git. No lo subas a GitHub ni pegues la clave en capturas, código o documentación.
- Comparte `.env.example` para indicar los nombres de las variables sin compartir secretos.
