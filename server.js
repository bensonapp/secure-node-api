const express = require('express');
const helmet = require('helmet');
const pino = require('pino');
const { z } = require('zod');

const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

// Security: Set secure HTTP headers
app.use(helmet());
app.use(express.json());

// Security: Strict payload validation schema
const payloadSchema = z.object({
    id: z.number().int().positive(),
    name: z.string().min(1).max(100),
    email: z.string().email().optional(),
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP' });
});

app.post('/api/data', (req, res) => {
    try {
        const payload = payloadSchema.parse(req.body);
        logger.info({ payload }, 'Data successfully validated and processed');
        res.json({ message: 'Data processed', data: payload });
    } catch (error) {
        logger.warn({ error: error.errors }, 'Validation failed');
        res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
});

// DevOps: Only start the server if run directly (allows importing in tests)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        logger.info(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
