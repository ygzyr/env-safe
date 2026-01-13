import { strict as assert } from 'assert';
import { test } from 'node:test';
import { parseEnvFile } from '../parser';
import { validateEnv } from '../rules';
import { writeFileSync, unlinkSync } from 'fs';

const TEST_FILE = '/tmp/test-env-safe-rules.env';

test('Rules: Production with DEBUG=true fails', () => {
    const content = `NODE_ENV=production
DEBUG=true
DATABASE_URL=postgres://prod/db
JWT_SECRET=super-secret-key-123`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const debugFail = results.find(r => r.variable === 'DEBUG' && r.type === 'fail');
    assert.ok(debugFail, 'Should fail on DEBUG=true in production');

    unlinkSync(TEST_FILE);
});

test('Rules: Production with LOG_LEVEL=debug fails', () => {
    const content = `NODE_ENV=production
LOG_LEVEL=debug
DATABASE_URL=postgres://prod/db
JWT_SECRET=super-secret-key-123`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const logFail = results.find(r => r.variable === 'LOG_LEVEL' && r.type === 'fail');
    assert.ok(logFail, 'Should fail on LOG_LEVEL=debug in production');

    unlinkSync(TEST_FILE);
});

test('Rules: Missing DATABASE_URL fails', () => {
    const content = `NODE_ENV=production
JWT_SECRET=super-secret-key-123`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const dbFail = results.find(r => r.variable === 'DATABASE_URL' && r.type === 'fail');
    assert.ok(dbFail, 'Should fail on missing DATABASE_URL');

    unlinkSync(TEST_FILE);
});

test('Rules: Missing JWT_SECRET in production fails', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://prod/db`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const jwtFail = results.find(r => r.variable === 'JWT_SECRET' && r.type === 'fail');
    assert.ok(jwtFail, 'Should fail on missing JWT_SECRET in production');

    unlinkSync(TEST_FILE);
});

test('Rules: Localhost in production fails', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://localhost/db
JWT_SECRET=super-secret-key-123`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const localhostFail = results.find(r => r.message.includes('localhost') && r.type === 'fail');
    assert.ok(localhostFail, 'Should fail on localhost in production');

    unlinkSync(TEST_FILE);
});

test('Rules: Weak password fails', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://prod/db
JWT_SECRET=super-secret-key-123
DB_PASSWORD=weak`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const passwordFail = results.find(r => r.variable === 'DB_PASSWORD' && r.type === 'fail');
    assert.ok(passwordFail, 'Should fail on weak password');

    unlinkSync(TEST_FILE);
});

test('Rules: Empty secret fails', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://prod/db
JWT_SECRET=super-secret-key-123
API_TOKEN=`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const tokenFail = results.find(r => r.variable === 'API_TOKEN' && r.type === 'fail');
    assert.ok(tokenFail, 'Should fail on empty token');

    unlinkSync(TEST_FILE);
});

test('Rules: Lowercase variable warns', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://prod/db
JWT_SECRET=super-secret-key-123
api_key=my-key-12345678`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const lowercaseWarn = results.find(r => r.variable === 'api_key' && r.type === 'warn');
    assert.ok(lowercaseWarn, 'Should warn on lowercase variable');

    unlinkSync(TEST_FILE);
});

test('Rules: Safe production environment passes', () => {
    const content = `NODE_ENV=production
DATABASE_URL=postgres://prod.example.com/db
JWT_SECRET=super-secret-key-123456
DEBUG=false
LOG_LEVEL=info`;

    writeFileSync(TEST_FILE, content);
    const env = parseEnvFile(TEST_FILE);
    const results = validateEnv(env);

    const failures = results.filter(r => r.type === 'fail');
    assert.equal(failures.length, 0, 'Should have no failures for safe environment');

    unlinkSync(TEST_FILE);
});
