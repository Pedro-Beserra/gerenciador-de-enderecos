import { createClient } from '@libsql/client';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let client;
let initPromise;

function getClient() {
    if (client) return client;

    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (url) {
        client = createClient({
            url,
            authToken,
        });
    } else {
        const dataDir = process.env.VERCEL ? '/tmp' : path.resolve(__dirname, '../../data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        const localDbPath = path.join(dataDir, 'local.db');
        client = createClient({
            url: `file:${localDbPath}`,
        });
    }

    return client;
}

async function initDB() {
    const db = getClient();

    if (!initPromise) {
        initPromise = db.execute(`
            CREATE TABLE IF NOT EXISTS enderecos (
                id TEXT PRIMARY KEY,
                pais VARCHAR(50) NOT NULL,
                estado VARCHAR(10) NOT NULL,
                cidade VARCHAR(100) NOT NULL,
                bairro VARCHAR(100) NOT NULL,
                rua VARCHAR(150) NOT NULL,
                numero VARCHAR(20),
                cep VARCHAR(8) NOT NULL,
                complemento VARCHAR(100),
                apelido VARCHAR(50),
                criado_em INTEGER,
                atualizado_em INTEGER
            )
        `).catch((err) => {
            initPromise = null;
            throw err;
        });
    }

    await initPromise;
    return db;
}

export { initDB };
