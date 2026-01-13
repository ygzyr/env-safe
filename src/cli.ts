#!/usr/bin/env node

import { parseEnvFile } from './parser';
import { validateEnv } from './rules';
import { reportResults } from './reporter';
import { generateExample } from './example';
import { existsSync } from 'fs';

const args = process.argv.slice(2);

if (args.length === 0) {
    console.log('Usage:');
    console.log('  env-safe check <file>    Validate .env file');
    console.log('  env-safe example <file>  Generate example .env');
    process.exit(1);
}

const command = args[0];
const filePath = args[1];

if (!filePath) {
    console.error('Error: File path is required');
    process.exit(1);
}

if (!existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
}

try {
    if (command === 'check') {
        const env = parseEnvFile(filePath);
        const results = validateEnv(env);
        const exitCode = reportResults(results);
        process.exit(exitCode);
    } else if (command === 'example') {
        generateExample(filePath);
        process.exit(0);
    } else {
        console.error(`Error: Unknown command: ${command}`);
        console.log('Valid commands: check, example');
        process.exit(1);
    }
} catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
}
