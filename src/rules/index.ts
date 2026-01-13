import { ValidationResult, ParsedEnv } from '../types';
import { validateProduction } from './production';
import { validateSecrets } from './secrets';

/**
 * Run all validation rules and return aggregated results
 */
export function validateEnv(env: ParsedEnv): ValidationResult[] {
    const results: ValidationResult[] = [];

    // Run all rule modules
    results.push(...validateProduction(env));
    results.push(...validateSecrets(env));

    return results;
}
