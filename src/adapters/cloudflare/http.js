export const json = (body, status, requestId, headers = {}) => {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json',
            'X-Request-Id': requestId,
            ...headers
        },
    });
};

export const errorResponse = (status, code, message, requestId) => {
    return json({ error: {code, message}, requestId }, status, requestId);
};
