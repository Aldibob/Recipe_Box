const fs = require('node:fs').promises;
const path = require('node:path');
const {getAllRecipes, getById, addRecipe} = require('./recipe_storage');
const publicDir = path.join(__dirname, '..', 'public');

function sendJson(res, statusCode, data, extraHeaders = {}) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        ...extraHeaders
    });
    res.end(JSON.stringify(data));
}

function readRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => resolve(body));
        req.on('error', err => reject(err));
    });
}

function validateRecipe(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a JSON object';
    }
    if (typeof data.title !== 'string' || data.title.trim() === '') {
        return 'Field "title" is required and must be a non-empty string';
    }
    if (typeof data.category !== 'string' || data.category.trim() === '') {
        return 'Field "category" is required and must be a non-empty string';
    }
    if (typeof data.prepTimeMinutes !== 'number' || Number.isNaN(data.prepTimeMinutes) || data.prepTimeMinutes <= 0) {
        return 'Field "prepTimeMinutes" is required and must be a positive number';
    }
    if (!Array.isArray(data.ingredients) || data.ingredients.length === 0 || !data.ingredients.every(i => typeof i === 'string' && i.trim() !== '')) {
        return 'Field "ingredients" is required and must be a non-empty array of strings';
    }
    return null;
}

async function handleRequest(req, res) {
    try {
        const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const pathname = parsedUrl.pathname;
        const method = req.method;

        const staticFiles = {
            '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
            '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
            '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' }
        };

        if (staticFiles[pathname]) {
            if (method !== 'GET') {
                return sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET' });
            }
            const fileInfo = staticFiles[pathname];
            const content = await fs.readFile(path.join(publicDir, fileInfo.file), 'utf-8');
            res.writeHead(200, { 'Content-Type': fileInfo.type });
            return res.end(content);
        }
        if (pathname === '/api/recipes') {
            if (method === 'GET') {
                let recipes = await getAllRecipes();
                const categoryFilter = parsedUrl.searchParams.get('category');

                if (categoryFilter) {
                    recipes = recipes.filter(
                        r => r.category.toLowerCase() === categoryFilter.trim().toLowerCase()
                    );
                }
                return sendJson(res, 200, recipes);
            }

            if (method === 'POST') {
                const rawBody = await readRequestBody(req);
                let parsedBody;

                try {
                    parsedBody = JSON.parse(rawBody);
                } catch {
                    return sendJson(res, 400, { error: 'Invalid JSON in request body' });
                }

                const validationError = validateRecipe(parsedBody);
                if (validationError) {
                    return sendJson(res, 400, { error: validationError });
                }

                const created = await addRecipe({
                    title: parsedBody.title.trim(),
                    category: parsedBody.category.trim(),
                    prepTimeMinutes: parsedBody.prepTimeMinutes,
                    ingredients: parsedBody.ingredients.map(i => i.trim())
                });

                return sendJson(res, 201, created);
            }
            return sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET, POST' });
        }

        if (pathname.startsWith('/api/recipes/')) {
            const idPart = pathname.slice('/api/recipes/'.length);

            // Если в пути лишние слэши, например /api/recipes/1/extra
            if (!idPart || idPart.includes('/')) {
                return sendJson(res, 404, { error: 'Route not found' });
            }

            if (method !== 'GET') {
                return sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET' });
            }

            const recipe = await getById(idPart);
            if (!recipe) {
                return sendJson(res, 404, { error: `Recipe with id ${idPart} not found` });
            }

            return sendJson(res, 200, recipe);
        }
         if (pathname.startsWith('/api')) {
            return sendJson(res, 404, { error: 'API endpoint not found' });
        }

        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 Not Found</h1><p>The requested page does not exist.</p>');

    } catch (err) {
        console.error('Unexpected server error:', err);
        if (!res.headersSent) {
            sendJson(res, 500, { error: 'Internal Server Error' });
        }
    }
}

module.exports = { handleRequest };