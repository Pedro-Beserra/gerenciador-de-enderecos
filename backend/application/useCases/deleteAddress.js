import { initDB } from '../../infrastructure/database/turso.js';

const addressDeleted = async (id) => {
    const db = await initDB();

    try {
        if (!id) {
            throw new Error("O ID do endereço é obrigatório");
        }

        const textQuery = `DELETE FROM enderecos WHERE id = ? RETURNING *`;
        const resultado = await db.execute({ sql: textQuery, args: [id] });

        if (resultado.rows.length === 0) return null;

        return resultado.rows[0];
    } catch (error) {
        console.error("Erro ao deletar endereço", error);
        throw error;
    }
}

export { addressDeleted };