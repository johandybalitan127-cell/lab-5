function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const estadoIA = error.esErrorIA ? Number(error.status) : NaN;
  let statusCode = Number(error.statusCode) || 500;
  let mensaje = 'Error interno del servidor.';

  if (error.esErrorIA && Number.isFinite(estadoIA)) {
    statusCode = estadoIA === 429
      ? 429
      : estadoIA === 503
        ? 503
        : 502;
    mensaje = statusCode === 429
      ? 'El servicio de IA está limitado temporalmente. Inténtalo más tarde.'
      : statusCode === 503
        ? 'El servicio de IA no está disponible temporalmente.'
        : 'No fue posible completar la solicitud al servicio de IA.';
  } else if (error.esErrorIA) {
    statusCode = 502;
    mensaje = 'No fue posible completar la solicitud al servicio de IA.';
  } else if (statusCode === 400) {
    mensaje = 'La solicitud no es válida.';
  } else if (statusCode === 404) {
    mensaje = error.message || 'El recurso solicitado no existe.';
  } else if (statusCode === 503) {
    mensaje = 'La integración con DeepSeek no está configurada. Define DEEPSEEK_API_KEY en el archivo .env.';
  }

  if (statusCode >= 500) {
    console.error('[error]', {
      tipo: error.name || 'Error',
      estado: estadoIA || statusCode,
      ruta: req.originalUrl
    });
  }

  return res.status(statusCode).json({ mensaje });
}

module.exports = errorHandler;
