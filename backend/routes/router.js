const express = require('express');
const { Login } = require('../apps/login/controller/ctlLogin');
const autenticaJWT = require('../middleware/autenticaJWT');
const pasto = require('../apps/pasto/controller/ctlPasto');
const piquete = require('../apps/piquete/controller/ctlPiquete');
const animal = require('../apps/animal/controller/ctlAnimal');
const alocado = require('../apps/alocado/controller/ctlAlocado');

const router = express.Router();
router.post('/Login', Login);
router.use(autenticaJWT);

router.get('/getAllPasto', pasto.GetAllPasto);
router.get('/getPastoByID/:id', pasto.GetPastoByID);
router.post('/insertPasto', pasto.InsertPasto);
router.put('/updatePasto/:id', pasto.UpdatePasto);
router.delete('/deletePasto/:id', pasto.DeletePasto);

router.get('/getAllPiquete', piquete.GetAllPiquete);
router.get('/getPiqueteByID/:id', piquete.GetPiqueteByID);
router.post('/insertPiquete', piquete.InsertPiquete);
router.put('/updatePiquete/:id', piquete.UpdatePiquete);
router.delete('/deletePiquete/:id', piquete.DeletePiquete);

router.get('/getAllAnimal', animal.GetAllAnimal);
router.get('/getAnimalByID/:id', animal.GetAnimalByID);
router.post('/insertAnimal', animal.InsertAnimal);
router.put('/updateAnimal/:id', animal.UpdateAnimal);
router.delete('/deleteAnimal/:id', animal.DeleteAnimal);

router.get('/getAllAlocado', alocado.GetAllAlocado);
router.get('/getAlocadoByID/:id', alocado.GetAlocadoByID);
router.post('/insertAlocado', alocado.InsertAlocado);
router.put('/updateAlocado/:id', alocado.UpdateAlocado);
router.delete('/deleteAlocado/:id', alocado.DeleteAlocado);

module.exports = router;
