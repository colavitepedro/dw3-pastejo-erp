const mdlAlocado = require('../model/mdlAlocado');

function idValido(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}
function dataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const date = new Date(`${data}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === data;
}
function dadosValidos(dados) {
  const idsValidos = idValido(dados?.animalidifk) && idValido(dados?.piqueteidfk);
  const dataFinalValida = dados?.datafinal == null || dados.datafinal === '' || dataValida(dados.datafinal);
  const periodoValido = !dados?.datafinal || dados.datafinal >= dados.datainicio;
  return dados && idsValidos && dataValida(dados.datainicio) && dataFinalValida && periodoValido;
}
function normalizarDados(dados) {
  return {
    ...dados,
    animalidifk: Number(dados.animalidifk),
    piqueteidfk: Number(dados.piqueteidfk),
    datafinal: dados.datafinal || null
  };
}

async function GetAllAlocado(req, res, next) {
  try {
    const registro = await mdlAlocado.GetAllAlocado();
    return res.json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function GetAlocadoByID(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const registro = await mdlAlocado.GetAlocadoByID(req.params.id);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Alocação não encontrada.' });
  } catch (error) { return next(error); }
}

async function InsertAlocado(req, res, next) {
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe animal, piquete e um período válido.' });
  try {
    const registro = await mdlAlocado.InsertAlocado(normalizarDados(req.body));
    return res.status(201).json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function UpdateAlocado(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe animal, piquete e um período válido.' });
  try {
    const registro = await mdlAlocado.UpdateAlocado(req.params.id, normalizarDados(req.body));
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Alocação não encontrada.' });
  } catch (error) { return next(error); }
}

async function DeleteAlocado(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const removido = await mdlAlocado.DeleteAlocado(req.params.id);
    return removido
      ? res.json({ status: 'ok', message: 'Alocação removida.' })
      : res.status(404).json({ status: 'erro', message: 'Alocação não encontrada.' });
  } catch (error) { return next(error); }
}

module.exports = { GetAllAlocado, GetAlocadoByID, InsertAlocado, UpdateAlocado, DeleteAlocado };
