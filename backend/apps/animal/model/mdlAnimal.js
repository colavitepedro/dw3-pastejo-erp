const { pool } = require('../../../database/databaseconfig');

async function GetAllAnimal() {
  const result = await pool.query(
    'SELECT * FROM animal WHERE removido = FALSE ORDER BY animalid'
  );
  return result.rows;
}

async function GetAnimalByID(id) {
  const result = await pool.query(
    'SELECT * FROM animal WHERE animalid = $1 AND removido = FALSE',
    [id]
  );
  return result.rows[0] || null;
}

async function InsertAnimal(dados) {
  const result = await pool.query(
    'INSERT INTO animal (nome, datanasc) VALUES ($1, $2) RETURNING *',
    [dados.nome.trim(), dados.datanasc]
  );
  return result.rows[0];
}

async function UpdateAnimal(id, dados) {
  const result = await pool.query(
    `UPDATE animal SET nome = $1, datanasc = $2
     WHERE animalid = $3 AND removido = FALSE RETURNING *`,
    [dados.nome.trim(), dados.datanasc, id]
  );
  return result.rows[0] || null;
}

async function DeleteAnimal(id) {
  const result = await pool.query(
    `UPDATE animal SET removido = TRUE
     WHERE animalid = $1 AND removido = FALSE RETURNING animalid`,
    [id]
  );
  return result.rowCount === 1;
}

module.exports = {
  GetAllAnimal,
  GetAnimalByID,
  InsertAnimal,
  UpdateAnimal,
  DeleteAnimal
};
