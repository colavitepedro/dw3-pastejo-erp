const { pool } = require('../../../database/databaseconfig');

async function GetAllPasto() {
  const result = await pool.query(
    'SELECT * FROM pasto WHERE removido = FALSE ORDER BY pastoid'
  );
  return result.rows;
}

async function GetPastoByID(id) {
  const result = await pool.query(
    'SELECT * FROM pasto WHERE pastoid = $1 AND removido = FALSE',
    [id]
  );
  return result.rows[0] || null;
}

async function InsertPasto(dados) {
  const result = await pool.query(
    'INSERT INTO pasto (descricao, areatotal) VALUES ($1, $2) RETURNING *',
    [dados.descricao.trim(), dados.areatotal]
  );
  return result.rows[0];
}

async function UpdatePasto(id, dados) {
  const result = await pool.query(
    `UPDATE pasto SET descricao = $1, areatotal = $2
     WHERE pastoid = $3 AND removido = FALSE RETURNING *`,
    [dados.descricao.trim(), dados.areatotal, id]
  );
  return result.rows[0] || null;
}

async function DeletePasto(id) {
  const result = await pool.query(
    `UPDATE pasto SET removido = TRUE
     WHERE pastoid = $1 AND removido = FALSE RETURNING pastoid`,
    [id]
  );
  return result.rowCount === 1;
}

module.exports = {
  GetAllPasto,
  GetPastoByID,
  InsertPasto,
  UpdatePasto,
  DeletePasto
};
