const fs = require('node:fs').promises;
const path = require('node:path');

const logDir = path.join(__dirname, '..', 'logs');
const logFile = path.join(logDir, 'requests.log');

function logRequest(req, res) {
    const start = Date.now();

    res.on('finish', async() => {
        const duration = Date.now() - start;
        const timestamp = new Date().toISOString();
        const logLine = `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`;
        console.log(logLine);

        try {
            await fs.mkdir(logDir, { recursive: true });
            await fs.appendFile(logFile, logLine + '\n', 'utf-8');
        } catch (err) {
            console.error('Failed to write log:', err.message);
        }
    })

}

module.exports = { logRequest };