import { ValidationResult } from './types';

/**
 * Format and display validation results
 * Returns exit code: 0 for safe, 1 for unsafe
 */
export function reportResults(results: ValidationResult[]): number {
    const passed = results.filter(r => r.type === 'pass');
    const failed = results.filter(r => r.type === 'fail');
    const warnings = results.filter(r => r.type === 'warn');

    // Display failures
    if (failed.length > 0) {
        for (const result of failed) {
            console.log(`✖ ${result.variable || 'UNKNOWN'}`);
            console.log(`  → ${result.message}`);
            console.log();
        }
    }

    // Display warnings
    if (warnings.length > 0) {
        for (const result of warnings) {
            console.log(`⚠ ${result.variable || 'UNKNOWN'}`);
            console.log(`  → ${result.message}`);
            console.log();
        }
    }

    // Summary
    console.log('Summary:');
    if (passed.length > 0) {
        console.log(`✔ ${passed.length} passed`);
    }
    if (failed.length > 0) {
        console.log(`✖ ${failed.length} failed`);
    }
    if (warnings.length > 0) {
        console.log(`⚠ ${warnings.length} warning${warnings.length > 1 ? 's' : ''}`);
    }
    console.log();

    // Final verdict
    if (failed.length > 0) {
        console.log('env-safe: unsafe environment');
        return 1;
    } else {
        console.log('env-safe: environment is safe');
        return 0;
    }
}
