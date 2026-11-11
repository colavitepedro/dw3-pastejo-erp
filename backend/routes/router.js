const express = require('express');
const { Login } = require('../apps/login/controller/ctlLogin');
const autenticaJWT = require('../middleware/autenticaJWT');
const { controllerFor } = require('../apps/_crud/controllerFactory');

const router = express.Router();
router.post('/Login', Login);
router.use(autenticaJWT);

const resources = [
  { name: 'Pasto', path: '/Pasto' },
  { name: 'Piquete', path: '/Piquete' },
  { name: 'Animal', path: '/Animal' },
  { name: 'Alocado', path: '/Alocado' }
];
for (const { name, path } of resources) {
  const api = controllerFor(name);
  router.get(`/getAll${name}`, api.GetAll);
  router.get(`/get${name}ByID/:id`, api.GetByID);
  router.post(`/insert${name}`, api.Insert);
  router.put(`/update${name}/:id`, api.Update);
  router.delete(`/delete${name}/:id`, api.Delete);
}

module.exports = router;
