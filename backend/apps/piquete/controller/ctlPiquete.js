const mdlPiquete = require('../model/mdlPiquete');

function idValido(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}
function coordenadaValida(valor, minimo, maximo) {
  return valor === undefined || valor === null || valor === '' ||
    (Number.isFinite(Number(valor)) && Number(valor) >= minimo && Number(valor) <= maximo);
}
function dadosValidos(dados) {
  return dados && typeof dados.descricao === 'string' && dados.descricao.trim() !== '' &&
    idValido(dados.pastoidfk) &&
    coordenadaValida(dados.latitude, -90, 90) &&
    coordenadaValida(dados.longitude, -180, 180);
}
function normalizarDados(dados) {
  return {
    ...dados,
    latitude: dados.latitude == null || dados.latitude === '' ? null : Number(dados.latitude),
    longitude: dados.longitude == null || dados.longitude === '' ? null : Number(dados.longitude),
    pastoidfk: Number(dados.pastoidfk)
  };
}

async function GetAllPiquete(req, res, next) {
  try {
    const registro = await mdlPiquete.GetAllPiquete();
    return res.json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function GetPiqueteByID(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const registro = await mdlPiquete.GetPiqueteByID(req.params.id);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Piquete não encontrado.' });
  } catch (error) { return next(error); }
}

async function InsertPiquete(req, res, next) {
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe descrição, pasto e coordenadas válidas.' });
  try {
    const registro = await mdlPiquete.InsertPiquete(normalizarDados(req.body));
    return res.status(201).json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function UpdatePiquete(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe descrição, pasto e coordenadas válidas.' });
  try {
    const registro = await mdlPiquete.UpdatePiquete(req.params.id, normalizarDados(req.body));
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Piquete não encontrado.' });
  } catch (error) { return next(error); }
}

async function DeletePiquete(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const removido = await mdlPiquete.DeletePiquete(req.params.id);
    return removido
      ? res.json({ status: 'ok', message: 'Piquete removido.' })
      : res.status(404).json({ status: 'erro', message: 'Piquete não encontrado.' });
  } catch (error) { return next(error); }
}

module.exports = { GetAllPiquete, GetPiqueteByID, InsertPiquete, UpdatePiquete, DeletePiquete };
