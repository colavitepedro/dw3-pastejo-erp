const mdlAnimal = require('../model/mdlAnimal');

function idValido(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}
function dataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const date = new Date(`${data}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === data;
}
function dadosValidos(dados) {
  return dados && typeof dados.nome === 'string' && dados.nome.trim() !== '' && dataValida(dados.datanasc);
}

async function GetAllAnimal(req, res, next) {
  try {
    const registro = await mdlAnimal.GetAllAnimal();
    return res.json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function GetAnimalByID(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const registro = await mdlAnimal.GetAnimalByID(req.params.id);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Animal não encontrado.' });
  } catch (error) { return next(error); }
}

async function InsertAnimal(req, res, next) {
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe nome e data de nascimento válidos.' });
  try {
    const registro = await mdlAnimal.InsertAnimal(req.body);
    return res.status(201).json({ status: 'ok', registro });
  } catch (error) { return next(error); }
}

async function UpdateAnimal(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ status: 'erro', message: 'Informe nome e data de nascimento válidos.' });
  try {
    const registro = await mdlAnimal.UpdateAnimal(req.params.id, req.body);
    return registro
      ? res.json({ status: 'ok', registro })
      : res.status(404).json({ status: 'erro', message: 'Animal não encontrado.' });
  } catch (error) { return next(error); }
}

async function DeleteAnimal(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
  try {
    const removido = await mdlAnimal.DeleteAnimal(req.params.id);
    return removido
      ? res.json({ status: 'ok', message: 'Animal removido.' })
      : res.status(404).json({ status: 'erro', message: 'Animal não encontrado.' });
  } catch (error) { return next(error); }
}

module.exports = { GetAllAnimal, GetAnimalByID, InsertAnimal, UpdateAnimal, DeleteAnimal };
