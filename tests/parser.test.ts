import { strict as assert } from 'assert';
import { test } from 'node:test';
import { parseEnvFile } from '../parser';
import { writeFileSync, unlinkSync } from 'fs';

const TEST_FILE = '/tmp/test-env-safe.env';

test('Parser: Basic parsing', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://localhost/db
DEBUG=false`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);

    assert.equal(env.variables.get('NODE_ENV')?.value, 'production');
    assert.equal(env.variables.get('DATABASE_URL')?.value, 'postgres://localhost/db');
    assert.equal(env.variables.get('DEBUG')?.value, 'false');

    unlinkSync(TEST_FILE);
});

test('Parser: Quoted values', () => {
    const content = `API_KEY="my-secret-key"
URL='https://example.com'`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);

    assert.equal(env.variables.get('API_KEY')?.value, 'my-secret-key');
    assert.equal(env.variables.get('URL')?.value, 'https://example.com');

    unlinkSync(TEST_FILE);
});

test('Parser: Comments', () => {
    const content = `# This is a comment
NODE_ENV=production
# Another comment`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);

    assert.equal(env.comments.length, 2);
    assert.equal(env.variables.size, 1);

    unlinkSync(TEST_FILE);
});

test('Parser: Duplicate detection', () => {
    const content = `API_KEY=first
API_KEY=second`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);

    assert.equal(env.duplicates.length, 1);
    assert.equal(env.duplicates[0], 'API_KEY');

    unlinkSync(TEST_FILE);
});

test('Parser: Empty lines', () => {
    const content = `NODE_ENV=production

DATABASE_URL=postgres://localhost/db`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);

    assert.equal(env.variables.size, 2);

    unlinkSync(TEST_FILE);
});
