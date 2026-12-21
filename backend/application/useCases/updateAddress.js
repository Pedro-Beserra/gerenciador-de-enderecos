import { initDB } from '../../infrastructure/database/turso.js';
import { validateAddress } from '../../domain/validation.js';

const addressUpdate = async (id, data) => {

    const db = await initDB();

    const validate = validateAddress(data);

    if (!validate.isValid) {
        const error = new Error("Falha na validação dos dados ao atualizar");
        error.errors = validate.errors;
        error.isValidationError = true;
        throw error;
    }

    const textQuery = `UPDATE enderecos SET pais = ?, estado = ?, cidade = ?, bairro = ?, rua = ?, numero = ?, cep = ?, complemento = ?, apelido = ?, atualizado_em = ? WHERE id = ? RETURNING *`;
    const cleanId = String(id).trim();

    const values = [
        data.pais,
        data.estado,
        data.cidade,
        data.bairro,
        data.rua,
        validate.normalizedNumero,
        validate.normalizedCep,
        data.complemento || null,
        data.apelido || null,
        Date.now(),
        cleanId
    ];

    const result = await db.execute({ sql: textQuery, args: values });

    return result.rows[0];
}

export { addressUpdate };