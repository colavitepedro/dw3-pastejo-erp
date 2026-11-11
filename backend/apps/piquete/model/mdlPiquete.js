const { pool } = require('../../../database/databaseconfig');

async function GetAllPiquete() {
  const result = await pool.query(
    'SELECT * FROM piquete WHERE removido = FALSE ORDER BY piqueteid'
  );
  return result.rows;
}

async function GetPiqueteByID(id) {
  const result = await pool.query(
    'SELECT * FROM piquete WHERE piqueteid = $1 AND removido = FALSE',
    [id]
  );
  return result.rows[0] || null;
}

async function InsertPiquete(dados) {
  const result = await pool.query(
    `INSERT INTO piquete (descricao, latitude, longitude, pastoidfk)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [dados.descricao.trim(), dados.latitude, dados.longitude, dados.pastoidfk]
  );
  return result.rows[0];
}

async function UpdatePiquete(id, dados) {
  const result = await pool.query(
    `UPDATE piquete
     SET descricao = $1, latitude = $2, longitude = $3, pastoidfk = $4
     WHERE piqueteid = $5 AND removido = FALSE RETURNING *`,
    [dados.descricao.trim(), dados.latitude, dados.longitude, dados.pastoidfk, id]
  );
  return result.rows[0] || null;
}

async function DeletePiquete(id) {
  const result = await pool.query(
    `UPDATE piquete SET removido = TRUE
     WHERE piqueteid = $1 AND removido = FALSE RETURNING piqueteid`,
    [id]
  );
  return result.rowCount === 1;
}

module.exports = {
  GetAllPiquete,
  GetPiqueteByID,
  InsertPiquete,
  UpdatePiquete,
  DeletePiquete
};
