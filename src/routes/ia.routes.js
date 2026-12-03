const express = require('express');
const { z } = require('zod');
const deepseekService = require('../services/deepseek.service');
const validar = require('../middlewares/validar');
const asyncHandler = require('../middlewares/asyncHandler');

const router = express.Router();
const esquemaPregunta = z.object({
  pregunta: z.string({
    error: (issue) => issue.input === undefined
      ? 'La pregunta es obligatoria.'
      : 'La pregunta debe ser texto.'
  }).trim()
    .min(3, 'La pregunta debe tener al menos 3 caracteres.')
    .max(2000, 'La pregunta no puede superar 2000 caracteres.')
});

/**
 * @openapi
 * /api/ia/preguntar:
 *   post:
 *     tags: [IA]
 *     summary: Preguntar a DeepSeek
 *     description: Envía una pregunta a DeepSeek y devuelve la respuesta y el uso real de tokens.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Pregunta'
 *           example:
 *             pregunta: ¿Qué es REST?
 *     responses:
 *       200:
 *         description: Respuesta generada por DeepSeek.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RespuestaIA'
 *       400:
 *         $ref: '#/components/responses/Error400'
 *       429:
 *         $ref: '#/components/responses/Error429'
 *       502:
 *         $ref: '#/components/responses/Error502'
 *       503:
 *         $ref: '#/components/responses/Error503'
 */
router.post('/preguntar', validar(esquemaPregunta), asyncHandler(async (req, res) => {
  const resultado = await deepseekService.preguntar(req.body.pregunta);
  return res.json(resultado);
}));

module.exports = router;
