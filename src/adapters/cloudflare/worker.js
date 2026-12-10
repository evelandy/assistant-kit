import { json, errorResponse } from './http.js';
import pkg from '../../../package.json';

const handleHealth = (method, requestId) => {
    if (method !== 'GET') {
        return errorResponse(405, "method_not_allowed", "Use GET for /health", requestId);
    }
    return json({ ok: true, version: pkg.version, requestId }, 200, requestId);
};

export default {
    async fetch(request, env, ctx) {
        const requestId = crypto.randomUUID();
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;
        switch(path) {
            case '/health':
                return handleHealth(method, requestId);
            default:
                return errorResponse(404, "not_found", "The requested resource was not found", requestId);
        }
    },
};
