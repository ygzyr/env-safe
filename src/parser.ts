import { readFileSync } from 'fs';
import { EnvVariable, ParsedEnv } from './types';

/**
 * Parse a .env file and return structured data
 */
export function parseEnvFile(filePath: string): ParsedEnv {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    const variables = new Map<string, EnvVariable>();
    const comments: string[] = [];
    const duplicates: string[] = [];
    const seenKeys = new Set<string>();

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const lineNumber = i + 1;

        // Skip empty lines
        if (!line) continue;

        // Capture comments
        if (line.startsWith('#')) {
            comments.push(line);
            continue;
        }

        // Parse key=value
        const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
        if (!match) continue;

        const key = match[1];
        let value = match[2];

        // Handle quoted values
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }

        // Check for duplicates
        if (seenKeys.has(key)) {
            duplicates.push(key);
        }
        seenKeys.add(key);

        variables.set(key, { key, value, line: lineNumber });
    }

    return { variables, comments, duplicates };
}

/**
 * Get a variable value or undefined if not found
 */
export function getVar(env: ParsedEnv, key: string): string | undefined {
    return env.variables.get(key)?.value;
}

/**
 * Check if a variable exists
 */
export function hasVar(env: ParsedEnv, key: string): boolean {
    return env.variables.has(key);
}
