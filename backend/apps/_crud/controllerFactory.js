const { modelFor } = require('./modelFactory');

function controllerFor(resourceName) {
  const model = modelFor(resourceName);
  const resourceLabel = resourceName.toLowerCase();
  function validId(value) { return /^\d+$/.test(String(value)) && Number(value) > 0; }
  function validPayload(body, partial = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
    return model.config.fields.every((field) => {
      const value = body[field];
      if (partial && value === undefined) return true;
      if (value === null || value === '') return ['datafinal', 'latitude', 'longitude'].includes(field);
      if (value === undefined) return false;
      if (['latitude', 'longitude', 'areatotal', 'pastoidfk', 'animalidifk', 'piqueteidfk'].includes(field)) return Number.isFinite(Number(value));
      if (['datanasc', 'datainicio', 'datafinal'].includes(field)) return value === null || /^\d{4}-\d{2}-\d{2}$/.test(String(value));
      return typeof value === 'string' && value.trim().length > 0;
    });
  }
  return {
    async GetAll(req, res, next) {
      try { return res.json({ status: 'ok', registro: await model.getAll() }); }
      catch (error) { return next(error); }
    },
    async GetByID(req, res, next) {
      if (!validId(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
      try {
        const row = await model.getById(req.params.id);
        return row ? res.json({ status: 'ok', registro: row }) : res.status(404).json({ status: 'erro', message: `${resourceLabel} não encontrado.` });
      } catch (error) { return next(error); }
    },
    async Insert(req, res, next) {
      if (!validPayload(req.body)) return res.status(400).json({ status: 'erro', message: 'Preencha todos os campos obrigatórios com valores válidos.' });
      try { return res.status(201).json({ status: 'ok', registro: await model.insert(req.body) }); }
      catch (error) { return next(error); }
    },
    async Update(req, res, next) {
      if (!validId(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
      if (!validPayload(req.body)) return res.status(400).json({ status: 'erro', message: 'Preencha todos os campos obrigatórios com valores válidos.' });
      try {
        const row = await model.update(req.params.id, req.body);
        return row ? res.json({ status: 'ok', registro: row }) : res.status(404).json({ status: 'erro', message: `${resourceLabel} não encontrado.` });
      } catch (error) { return next(error); }
    },
    async Delete(req, res, next) {
      if (!validId(req.params.id)) return res.status(400).json({ status: 'erro', message: 'ID inválido.' });
      try {
        const deleted = await model.softDelete(req.params.id);
        return deleted ? res.json({ status: 'ok', message: 'Registro removido.' }) : res.status(404).json({ status: 'erro', message: `${resourceLabel} não encontrado.` });
      } catch (error) { return next(error); }
    }
  };
}

module.exports = { controllerFor };
