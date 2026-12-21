import { initDB } from '../../infrastructure/database/turso.js';

const getId = async (id) => {
    const db = await initDB();

    const textQuery = `SELECT * FROM enderecos WHERE id = ?`;

    const getById = await db.execute({ sql: textQuery, args: [id] });
    return getById.rows[0];
}

export { getId };