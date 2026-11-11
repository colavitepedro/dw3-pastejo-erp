const mdlPasto = require('../model/mdlPasto');

function idValido(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}
function dadosValidos(dados) {
  return dados && typeof dados.descricao === 'string' && dados.descricao.trim() !== '' &&
    Number.isFinite(Number(dados.areatotal)) && Number(dados.areatotal) > 0;
}

async function GetAllPasto(req, res, next) {
  try {
    const registro = await mdlPasto.GetAllPasto();
    return res.json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function GetPastoByID(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const registro = await mdlPasto.GetPastoByID(req.params.id);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Pasto não encontrado.' });
  } catch (error) { return next(error); }
}

async function InsertPasto(req, res, next) {
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe descrição e área maior que zero.' });
  try {
    const registro = await mdlPasto.InsertPasto(req.body);
    return res.status(201).json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function UpdatePasto(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe descrição e área maior que zero.' });
  try {
    const registro = await mdlPasto.UpdatePasto(req.params.id, req.body);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Pasto não encontrado.' });
  } catch (error) { return next(error); }
}

async function DeletePasto(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const removido = await mdlPasto.DeletePasto(req.params.id);
    return removido
      ? res.json({ status: 'ok', message: 'Pasto removido.' })
      : res.status(404).json({ status: 'erro', message: 'Pasto não encontrado.' });
  } catch (error) { return next(error); }
}

module.exports = { GetAllPasto, GetPastoByID, InsertPasto, UpdatePasto, DeletePasto };
