import express from 'express';
import cors from 'cors';
import addressRounting from "./infrastructure/http/addressRouting.js";
import { initDB } from './infrastructure/database/turso.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
    try {
        await initDB();
        next();
    } catch (error) {
        console.error('✗ Erro na inicialização do banco de dados:', error);
        res.status(500).json({ erro: 'Erro ao conectar ao banco de dados.' });
    }
});

app.use('/v1', addressRounting);

if (!process.env.VERCEL) {
    initDB()
        .then(() => {
            app.listen(port, () => {
                console.log(`🚀 Servidor rodando com sucesso na porta localhost:${port}`);
            });
        })
        .catch((error) => {
            console.error('✗ Erro crítico na inicialização do servidor:', error);
            process.exit(1);
        });
}

export default app;