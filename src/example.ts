import { readFileSync } from 'fs';
import { ParsedEnv } from './types';

/**
 * Generate an example .env file by stripping values
 */
export function generateExample(filePath: string): void {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const output: string[] = [];

    for (const line of lines) {
        const trimmed = line.trim();

        // Preserve comments and empty lines
        if (!trimmed || trimmed.startsWith('#')) {
            output.push(line);
            continue;
        }

        // Parse key=value and strip value
        const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
        if (match) {
            output.push(`${match[1]}=`);
        }
    }

    // Sort non-comment, non-empty lines
    const comments: string[] = [];
    const variables: string[] = [];

    for (const line of output) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
            comments.push(line);
        } else {
            variables.push(line);
        }
    }

    // Sort variables alphabetically
    variables.sort();

    // Output to stdout
    console.log('# Example .env file (values stripped)');
    console.log();
    for (const variable of variables) {
        console.log(variable);
    }
    console.log();
    console.log('# Comments from original file:');
    for (const comment of comments) {
        if (comment.trim()) {
            console.log(comment);
        }
    }
}
