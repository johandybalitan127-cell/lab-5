const swaggerJSDoc = require('swagger-jsdoc');

const opciones = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Lab 5: Notas + IA',
      version: '1.0.0',
      description: 'API REST para gestionar notas e integrarse con DeepSeek.'
    },
    servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],
    tags: [
      { name: 'Notas', description: 'Operaciones CRUD de notas' },
      { name: 'IA', description: 'Operaciones de inteligencia artificial' }
    ],
    components: {
      schemas: {
        Nota: {
          type: 'object',
          required: ['id', 'titulo', 'contenido'],
          properties: {
            id: { type: 'integer', example: 1 },
            titulo: { type: 'string', maxLength: 100, example: 'Aprender Express' },
            contenido: { type: 'string', maxLength: 5000, example: 'Express es un framework para Node.js.' }
          }
        },
        NuevaNota: {
          type: 'object',
          required: ['titulo', 'contenido'],
          properties: {
            titulo: { type: 'string', minLength: 1, maxLength: 100, example: 'Aprender Express' },
            contenido: { type: 'string', minLength: 1, maxLength: 5000, example: 'Express es un framework para Node.js.' }
          }
        },
        Pregunta: {
          type: 'object',
          required: ['pregunta'],
          properties: {
            pregunta: { type: 'string', minLength: 3, maxLength: 2000, example: '¿Qué es REST?' }
          }
        },
        UsoTokens: {
          type: 'object',
          required: ['input_tokens', 'output_tokens'],
          properties: {
            input_tokens: { type: 'integer', example: 18 },
            output_tokens: { type: 'integer', example: 142 }
          }
        },
        RespuestaIA: {
          type: 'object',
          required: ['respuesta', 'uso'],
          properties: {
            respuesta: { type: 'string', example: 'REST es un estilo de arquitectura para diseñar servicios web.' },
            uso: { $ref: '#/components/schemas/UsoTokens' }
          }
        },
        ResumenNota: {
          type: 'object',
          required: ['notaId', 'resumen'],
          properties: {
            notaId: { type: 'integer', example: 1 },
            resumen: { type: 'string', example: '• Primera idea principal.\n• Segunda idea principal.\n• Tercera idea principal.' }
          }
        },
        Error: {
          type: 'object',
          required: ['mensaje'],
          properties: { mensaje: { type: 'string', example: 'La solicitud no es válida.' } }
        },
        ErrorValidacion: {
          type: 'object',
          required: ['mensaje', 'detalles'],
          properties: {
            mensaje: { type: 'string', example: 'Los datos enviados no son válidos.' },
            detalles: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  campo: { type: 'string', example: 'titulo' },
                  mensaje: { type: 'string', example: 'El título es obligatorio.' }
                }
              }
            }
          }
        }
      },
      responses: {
        Error400: {
          description: 'Datos o identificador inválidos.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorValidacion' } } }
        },
        Error404: {
          description: 'La nota no existe.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
        },
        Error429: {
          description: 'Límite de solicitudes de DeepSeek alcanzado.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
        },
        Error502: {
          description: 'Error al comunicarse con el servicio de DeepSeek.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
        },
        Error503: {
          description: 'Servicio de DeepSeek no disponible o sin configurar.',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
        }
      }
    }
  },
  apis: ['./src/routes/*.routes.js']
};

module.exports = swaggerJSDoc(opciones);
