import { initDB } from '../../infrastructure/database/turso.js';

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
            LIMIT ? OFFSET ?
        `;

        const resultado = await db.execute({ sql: textQuery, args: [limit, offset] });

        if (resultado.rows.length === 0) {
            return { results: [], total: 0 };
        }

        const total = Number(resultado.rows[0].total_registros);

        return {
            results: resultado.rows,
            total: total
        };
    }

    const searchPattern = `%${search}%`;
    const textQuery = `
        SELECT *, COUNT(*) OVER() as total_registros 
        FROM enderecos 
        WHERE LOWER(pais) LIKE LOWER(?)
           OR LOWER(estado) LIKE LOWER(?)
           OR LOWER(cidade) LIKE LOWER(?)
           OR LOWER(bairro) LIKE LOWER(?)
           OR LOWER(rua) LIKE LOWER(?)
           OR LOWER(COALESCE(numero, '')) LIKE LOWER(?)
           OR LOWER(cep) LIKE LOWER(?)
           OR LOWER(COALESCE(apelido, '')) LIKE LOWER(?)
        ORDER BY ${safeSortBy} ${safeOrder}
        LIMIT ? OFFSET ?
    `;

    const values = [
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern,
        limit,
        offset
    ];
    const result = await db.execute({ sql: textQuery, args: values });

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
