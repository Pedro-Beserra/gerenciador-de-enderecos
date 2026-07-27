import { initDB } from '../../infrastructure/database/pglite.js';

const addressList = async ({ search, page = 1, limit = 5, sortBy = 'criado_em', order = 'desc' }) => {

    const db = await initDB();
    // Calcula quantas linhas pular baseado na página atual
    const offset = (page - 1) * limit;

    const validColumns = ['apelido', 'criado_em', 'atualizado_em', 'cidade', 'estado'];
    const safeSortBy = validColumns.includes(sortBy) ? sortBy : 'criado_em';
    const safeOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    if (!search) {

        const textQuery = `
            SELECT *, COUNT(*) OVER() as total_registros 
            FROM enderecos 
            ORDER BY ${safeSortBy} ${safeOrder}
            LIMIT $1 OFFSET $2
        `;

        const resultado = await db.query(textQuery, [limit, offset]);

        if (resultado.rows.length === 0) {
            return { results: [], total: 0 };
        }

        const total = Number(resultado.rows[0].total_registros);

        return {
            results: resultado.rows,
            total: total
        };
    }

    const textQuery = `
        SELECT *, COUNT(*) OVER() as total_registros 
        FROM enderecos 
        WHERE pais ILIKE $1 
           OR estado ILIKE $1 
           OR cidade ILIKE $1 
           OR bairro ILIKE $1 
           OR rua ILIKE $1 
           OR numero ILIKE $1
           OR cep ILIKE $1
        ORDER BY ${safeSortBy} ${safeOrder}
        LIMIT $2 OFFSET $3
    `;

    const values = [`%${search}%`, limit, offset];
    const result = await db.query(textQuery, values);

    if (result.rows.length === 0) {
        return { results: [], total: 0 };
    }

    const total = Number(result.rows[0].total_registros);

    return {
        results: result.rows,
        total: total
    };
}

export { addressList };
