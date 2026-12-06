const http = require('http');
const { loadEnv } = require('./src/env');
const { createChatCompletion, normalizeMessages } = require('./src/groq');

loadEnv();

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

function setCorsHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', CLIENT_ORIGIN);
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(response, statusCode, payload) {
  setCorsHeaders(response);
  response.writeHead(statusCode, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = '';

    request.on('data', (chunk) => {
      body += chunk;

      if (body.length > 1024 * 1024) {
        reject(Object.assign(new Error('Request body is too large.'), { statusCode: 413 }));
        request.destroy();
      }
    });

    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON request body.'), { statusCode: 400 }));
      }
    });

    request.on('error', reject);
  });
}

async function handleChat(request, response) {
  const body = await readJson(request);
  const messages = normalizeMessages(body.messages);
  const message = await createChatCompletion(messages);

  sendJson(response, 200, { message });
}

const server = http.createServer(async (request, response) => {
  setCorsHeaders(response);

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (request.method === 'GET' && url.pathname === '/health') {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/api/chat') {
      await handleChat(request, response);
      return;
    }

    sendJson(response, 404, { error: 'Route not found.' });
  } catch (error) {
    sendJson(response, error.statusCode || 500, {
      error: error.message || 'Unexpected server error.',
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Groq chat proxy listening on http://${HOST}:${PORT}`);
});
