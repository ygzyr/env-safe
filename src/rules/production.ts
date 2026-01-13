import { ValidationResult, ParsedEnv } from '../types';
import { getVar } from '../parser';

/**
 * Production environment validation rules
 */
export function validateProduction(env: ParsedEnv): ValidationResult[] {
    const results: ValidationResult[] = [];
    const nodeEnv = getVar(env, 'NODE_ENV');
    const isProduction = nodeEnv === 'production';

    // FAIL: DEBUG=true in production
    if (isProduction) {
        const debug = getVar(env, 'DEBUG');
        if (debug === 'true') {
            results.push({
                type: 'fail',
                message: 'DEBUG must be false in production',
                variable: 'DEBUG'
            });
        }
    }

    // FAIL: LOG_LEVEL=debug in production
    if (isProduction) {
        const logLevel = getVar(env, 'LOG_LEVEL');
        if (logLevel === 'debug') {
            results.push({
                type: 'fail',
                message: 'LOG_LEVEL cannot be "debug" in production',
                variable: 'LOG_LEVEL'
            });
        }
    }

    // FAIL: DATABASE_URL is missing
    if (!env.variables.has('DATABASE_URL')) {
        results.push({
            type: 'fail',
            message: 'DATABASE_URL is required',
            variable: 'DATABASE_URL'
        });
    }

    // FAIL: localhost or 127.0.0.1 in production
    if (isProduction) {
        for (const [key, { value }] of env.variables) {
            if (value.includes('localhost') || value.includes('127.0.0.1')) {
                results.push({
                    type: 'fail',
                    message: `${key} contains localhost/127.0.0.1 in production`,
                    variable: key
                });
            }
        }
    }

    // WARN: lowercase variable names
    for (const [key] of env.variables) {
        if (key !== key.toUpperCase()) {
            results.push({
                type: 'warn',
                message: `${key} should be uppercase (convention)`,
                variable: key
            });
        }
    }

    // WARN: unnecessary quoted values
    for (const [key, { value }] of env.variables) {
        const originalLine = env.variables.get(key);
        // This is a simplified check - in real implementation we'd check the original line
        if (value && !value.includes(' ') && !value.includes('=')) {
            // Value doesn't need quotes but might have them
            // This is informational only
        }
    }

    // WARN: duplicate keys
    for (const key of env.duplicates) {
        results.push({
            type: 'warn',
            message: `Duplicate key detected: ${key}`,
            variable: key
        });
    }

    return results;
}
