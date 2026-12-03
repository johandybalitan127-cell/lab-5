const express = require('express');
const { z } = require('zod');
const notasService = require('../services/notas.service');
const deepseekService = require('../services/deepseek.service');
const validar = require('../middlewares/validar');
const asyncHandler = require('../middlewares/asyncHandler');

const router = express.Router();

const esquemaNota = z.object({
  titulo: z.string({
    error: (issue) => issue.input === undefined
      ? 'El título es obligatorio.'
      : 'El título debe ser texto.'
  }).trim().min(1, 'El título es obligatorio.').max(100, 'El título no puede superar 100 caracteres.'),
  contenido: z.string({
    error: (issue) => issue.input === undefined
      ? 'El contenido es obligatorio.'
      : 'El contenido debe ser texto.'
  }).trim().min(1, 'El contenido es obligatorio.').max(5000, 'El contenido no puede superar 5000 caracteres.')
});

const esquemaId = z.object({
  id: z.coerce.number().int().positive()
});

/**
 * @openapi
 * /api/notas:
 *   get:
 *     tags: [Notas]
 *     summary: Listar notas
 *     description: Devuelve todas las notas almacenadas en memoria.
 *     responses:
 *       200:
 *         description: Lista de notas.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Nota'
 *             example:
 *               - id: 1
 *                 titulo: Aprender Express
 *                 contenido: Express es un framework para Node.js.
 */
router.get('/', (req, res) => {
  res.json(notasService.listarNotas());
});

/**
 * @openapi
 * /api/notas/{id}/resumen:
 *   post:
 *     tags: [Notas, IA]
 *     summary: Resumir una nota con DeepSeek
 *     description: Solicita a DeepSeek un resumen en español de exactamente tres viñetas breves.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identificador numérico de la nota.
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Resumen generado por DeepSeek.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ResumenNota'
 *             example:
 *               notaId: 1
 *               resumen: "• Primera idea principal.\n• Segunda idea principal.\n• Tercera idea principal."
 *       400:
 *         $ref: '#/components/responses/Error400'
 *       404:
 *         $ref: '#/components/responses/Error404'
 *       429:
 *         $ref: '#/components/responses/Error429'
 *       502:
 *         $ref: '#/components/responses/Error502'
 *       503:
 *         $ref: '#/components/responses/Error503'
 */
router.post('/:id/resumen', asyncHandler(async (req, res) => {
  const resultado = esquemaId.safeParse(req.params);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }

  const { id } = resultado.data;
  const nota = notasService.buscarNotaPorId(id);

  if (!nota) {
    const error = new Error('La nota solicitada no existe.');
    error.statusCode = 404;
    throw error;
  }

  const { respuesta } = await deepseekService.preguntar(
    `Resume el siguiente contenido en exactamente 3 viñetas breves, escritas en español:\n\n${nota.contenido}`,
    'Responde únicamente con exactamente tres viñetas breves en español. No agregues introducción ni conclusión.'
  );

  return res.json({ notaId: nota.id, resumen: respuesta });
}));

/**
 * @openapi
 * /api/notas:
 *   post:
 *     tags: [Notas]
 *     summary: Crear una nota
 *     description: Valida y guarda una nota en memoria.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NuevaNota'
 *           example:
 *             titulo: Aprender Express
 *             contenido: Express es un framework para crear APIs con Node.js.
 *     responses:
 *       201:
 *         description: Nota creada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Nota'
 *       400:
 *         $ref: '#/components/responses/Error400'
 */
router.post('/', validar(esquemaNota), (req, res) => {
  res.status(201).json(notasService.crearNota(req.body));
});

/**
 * @openapi
 * /api/notas/{id}:
 *   get:
 *     tags: [Notas]
 *     summary: Consultar una nota
 *     description: Busca y devuelve una nota por su identificador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identificador numérico de la nota.
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Nota encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Nota'
 *       400:
 *         $ref: '#/components/responses/Error400'
 *       404:
 *         $ref: '#/components/responses/Error404'
 */
router.get('/:id', (req, res, next) => {
  const resultado = esquemaId.safeParse(req.params);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }

  const nota = notasService.buscarNotaPorId(resultado.data.id);
  if (!nota) {
    const error = new Error('La nota solicitada no existe.');
    error.statusCode = 404;
    return next(error);
  }

  return res.json(nota);
});

/**
 * @openapi
 * /api/notas/{id}:
 *   delete:
 *     tags: [Notas]
 *     summary: Eliminar una nota
 *     description: Elimina una nota existente usando su identificador.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Identificador numérico de la nota.
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       204:
 *         description: Nota eliminada correctamente.
 *       400:
 *         $ref: '#/components/responses/Error400'
 *       404:
 *         $ref: '#/components/responses/Error404'
 */
router.delete('/:id', (req, res, next) => {
  const resultado = esquemaId.safeParse(req.params);
  if (!resultado.success) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }

  if (!notasService.eliminarNota(resultado.data.id)) {
    const error = new Error('La nota solicitada no existe.');
    error.statusCode = 404;
    return next(error);
  }

  return res.status(204).end();
});

module.exports = router;
