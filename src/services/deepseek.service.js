const API_URL = 'https://api.deepseek.com/chat/completions';

async function preguntar(texto, system = 'Responde siempre en español.') {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    const error = new Error('La integración con DeepSeek no está configurada.');
    error.statusCode = 503;
    throw error;
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
        max_tokens: 1024,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: texto }
        ]
      }),
      signal: AbortSignal.timeout(60000)
    });
  } catch (cause) {
    const error = new Error('No fue posible conectar con DeepSeek.');
    error.cause = cause;
    error.esErrorIA = true;
    throw error;
  }

  if (!respuesta.ok) {
    const error = new Error('DeepSeek rechazó la solicitud.');
    error.status = respuesta.status;
    error.esErrorIA = true;
    throw error;
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch (cause) {
    const error = new Error('DeepSeek devolvió una respuesta inválida.');
    error.cause = cause;
    error.esErrorIA = true;
    throw error;
  }

  const respuestaTexto = datos.choices?.[0]?.message?.content?.trim();
  if (!respuestaTexto) {
    const error = new Error('DeepSeek no devolvió un bloque de texto.');
    error.esErrorIA = true;
    throw error;
  }

  return {
    respuesta: respuestaTexto,
    uso: {
      input_tokens: datos.usage?.prompt_tokens ?? 0,
      output_tokens: datos.usage?.completion_tokens ?? 0
    }
  };
}

module.exports = { preguntar };
