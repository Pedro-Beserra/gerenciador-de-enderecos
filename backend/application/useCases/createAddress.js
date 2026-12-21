import { initDB } from '../../infrastructure/database/turso.js';
import { validateAddress } from "../../domain/validation.js";

const createAddress = async (addressData) => {
    const db = await initDB();

    const validation = validateAddress(addressData);

    // Se falhar na validação, lança um erro customizado para o controller capturar
    if (!validation.isValid) {
        const error = new Error("Falha na validação dos dados.");
        error.errors = validation.errors;
        error.isValidationError = true;
        throw error;
    }

    try {
        const id = crypto.randomUUID();
        const now = Date.now();

        const textQuery = `INSERT INTO enderecos(id, pais, estado, cidade, bairro, rua, numero, cep, complemento, apelido, criado_em, atualizado_em)
        VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`;

        const values = [
            id,
            addressData.pais,
            addressData.estado,
            addressData.cidade,
            addressData.bairro,
            addressData.rua,
            validation.normalizedNumero,
            validation.normalizedCep,
            addressData.complemento || null,
            addressData.apelido || null,
            now,
            now
        ];

        const resultado = await db.execute({ sql: textQuery, args: values });

        return resultado.rows[0];
    } catch (error) {
        console.error("Erro ao salvar endereço no Turso:", error);
        throw error;
    }
};

export { createAddress };