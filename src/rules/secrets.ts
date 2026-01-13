import { ValidationResult, ParsedEnv } from '../types';
import { getVar } from '../parser';

/**
 * Secrets and sensitive data validation rules
 */
export function validateSecrets(env: ParsedEnv): ValidationResult[] {
    const results: ValidationResult[] = [];
    const nodeEnv = getVar(env, 'NODE_ENV');
    const isProduction = nodeEnv === 'production';

    // FAIL: JWT_SECRET missing in production
    if (isProduction && !env.variables.has('JWT_SECRET')) {
        results.push({
            type: 'fail',
            message: 'JWT_SECRET is required in production',
            variable: 'JWT_SECRET'
        });
    }

    // FAIL: Variables containing PASSWORD, SECRET, or TOKEN with weak values
    const sensitiveKeywords = ['PASSWORD', 'SECRET', 'TOKEN'];

    for (const [key, { value }] of env.variables) {
        const keyUpper = key.toUpperCase();
        const hasSensitiveKeyword = sensitiveKeywords.some(keyword =>
            keyUpper.includes(keyword)
        );

        if (hasSensitiveKeyword) {
            // Empty value
            if (!value || value.trim() === '') {
                results.push({
                    type: 'fail',
                    message: `${key} cannot be empty (sensitive credential)`,
                    variable: key
                });
            }
            // Too short
            else if (value.length < 8) {
                results.push({
                    type: 'fail',
                    message: `${key} must be at least 8 characters (currently ${value.length})`,
                    variable: key
                });
            }
        }
    }

    // WARN: Empty non-critical values
    for (const [key, { value }] of env.variables) {
        const keyUpper = key.toUpperCase();
        const isSensitive = sensitiveKeywords.some(keyword =>
            keyUpper.includes(keyword)
        );
        const isCritical = ['DATABASE_URL', 'NODE_ENV', 'JWT_SECRET'].includes(key);

        if (!isSensitive && !isCritical && (!value || value.trim() === '')) {
            results.push({
                type: 'warn',
                message: `${key} is defined but empty`,
                variable: key
            });
        }
    }

    return results;
}
