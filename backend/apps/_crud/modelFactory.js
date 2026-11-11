const { pool } = require('../../../database/databaseconfig');

const resources = {
  Pasto: { table: 'pasto', id: 'pastoid', fields: ['descricao', 'areatotal'] },
  Piquete: { table: 'piquete', id: 'piqueteid', fields: ['descricao', 'latitude', 'longitude', 'pastoidfk'] },
  Animal: { table: 'animal', id: 'animalid', fields: ['nome', 'datanasc'] },
  Alocado: { table: 'alocado', id: 'alocadoid', fields: ['animalidifk', 'piqueteidfk', 'datainicio', 'datafinal'] }
};

function modelFor(resourceName) {
  const config = resources[resourceName];
  if (!config) throw new Error('Recurso não configurado.');
  return {
    config,
    async getAll() {
      const { rows } = await pool.query(`SELECT * FROM ${config.table} WHERE removido = FALSE ORDER BY ${config.id}`);
      return rows;
    },
    async getById(id) {
      const { rows } = await pool.query(`SELECT * FROM ${config.table} WHERE ${config.id} = $1 AND removido = FALSE`, [id]);
      return rows[0] || null;
    },
    async insert(values) {
      const placeholders = config.fields.map((_, index) => `$${index + 1}`).join(', ');
      const { rows } = await pool.query(
        `INSERT INTO ${config.table} (${config.fields.join(', ')}) VALUES (${placeholders}) RETURNING *`,
        config.fields.map((field) => values[field] ?? null)
      );
      return rows[0];
    },
    async update(id, values) {
      const assignments = config.fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
      const { rows } = await pool.query(
        `UPDATE ${config.table} SET ${assignments} WHERE ${config.id} = $${config.fields.length + 1} AND removido = FALSE RETURNING *`,
        [...config.fields.map((field) => values[field] ?? null), id]
      );
      return rows[0] || null;
    },
    async softDelete(id) {
      const { rows } = await pool.query(
        `UPDATE ${config.table} SET removido = TRUE WHERE ${config.id} = $1 AND removido = FALSE RETURNING ${config.id}`,
        [id]
      );
      return rows.length === 1;
    }
  };
}

module.exports = { modelFor, resources };
