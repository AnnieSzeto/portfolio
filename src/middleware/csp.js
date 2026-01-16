import { serverConfig } from '@config/server.js';

export async function onRequest(context, next) {
    const response = await next();
    
    if (serverConfig.csp && !import.meta.env.DEV) {
        const cspString = Object.entries(serverConfig.csp)
            .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
            .join('; ');
        
        response.headers.set('Content-Security-Policy', cspString);
    }
    
    return response;
}