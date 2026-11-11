const { pool } = require('../../../database/databaseconfig');

async function GetAllAlocado() {
  const result = await pool.query(
    'SELECT * FROM alocado WHERE removido = FALSE ORDER BY alocadoid'
  );
  return result.rows;
}

async function GetAlocadoByID(id) {
  const result = await pool.query(
    'SELECT * FROM alocado WHERE alocadoid = $1 AND removido = FALSE',
    [id]
  );
  return result.rows[0] || null;
}

async function InsertAlocado(dados) {
  const result = await pool.query(
    `INSERT INTO alocado (animalidifk, piqueteidfk, datainicio, datafinal)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [dados.animalidifk, dados.piqueteidfk, dados.datainicio, dados.datafinal]
  );
  return result.rows[0];
}

async function UpdateAlocado(id, dados) {
  const result = await pool.query(
    `UPDATE alocado
     SET animalidifk = $1, piqueteidfk = $2, datainicio = $3, datafinal = $4
     WHERE alocadoid = $5 AND removido = FALSE RETURNING *`,
    [dados.animalidifk, dados.piqueteidfk, dados.datainicio, dados.datafinal, id]
  );
  return result.rows[0] || null;
}

async function DeleteAlocado(id) {
  const result = await pool.query(
    `UPDATE alocado SET removido = TRUE
     WHERE alocadoid = $1 AND removido = FALSE RETURNING alocadoid`,
    [id]
  );
  return result.rowCount === 1;
}

module.exports = {
  GetAllAlocado,
  GetAlocadoByID,
  InsertAlocado,
  UpdateAlocado,
  DeleteAlocado
};
