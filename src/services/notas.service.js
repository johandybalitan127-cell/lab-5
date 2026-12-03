const notas = [];
let siguienteId = 1;

function listarNotas() {
  return [...notas];
}

function buscarNotaPorId(id) {
  return notas.find((nota) => nota.id === Number(id)) || null;
}

function crearNota({ titulo, contenido }) {
  const nota = {
    id: siguienteId,
    titulo,
    contenido
  };

  siguienteId += 1;
  notas.push(nota);
  return nota;
}

function eliminarNota(id) {
  const indice = notas.findIndex((nota) => nota.id === Number(id));

  if (indice === -1) {
    return false;
  }

  notas.splice(indice, 1);
  return true;
}

module.exports = {
  listarNotas,
  buscarNotaPorId,
  crearNota,
  eliminarNota
};
