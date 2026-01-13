# env-safe

**Production-ready, opinionated CLI tool for validating `.env` files**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## The Problem

Production failures often stem from misconfigured environment variables:
- Debug mode left enabled
- Localhost URLs in production
- Weak or missing secrets
- Database connection strings pointing to development servers

**env-safe** catches these issues before they reach production.

---

## Philosophy

This tool is **intentionally opinionated and non-configurable**.

### What env-safe DOES:
✅ Enforce production-safe environment configurations  
✅ Validate secrets meet minimum security standards  
✅ Fail fast with clear, actionable error messages  
✅ Integrate seamlessly into CI/CD pipelines  

### What env-safe will NEVER do:
❌ Allow custom rules or configuration files  
❌ Provide "warning-only" mode for critical failures  
❌ Support plugins or extensions  
❌ Auto-fix issues (you must fix them manually)  

**If a rule feels debatable, we enforce it anyway.** Production safety > flexibility.

---

## Installation

```bash
npm install -g @yagzyr/env-safe
```

Or use directly with `npx`:

```bash
npx @yagzyr/env-safe check .env
```

---

## Usage

### Check Command

Validate your `.env` file:

```bash
env-safe check .env
```

**Example Output (Unsafe):**

```
✖ DEBUG
  → DEBUG must be false in production

✖ DATABASE_URL
  → DATABASE_URL is required

✖ API_URL
  → API_URL contains localhost/127.0.0.1 in production

⚠ api_key
  → api_key should be uppercase (convention)

Summary:
✖ 3 failed
⚠ 1 warning

env-safe: unsafe environment
```

**Exit Codes:**
- `0` → Environment is safe
- `1` → Environment is unsafe (fails CI)

---

### Example Command

Generate an example `.env` file with values stripped:

```bash
env-safe example .env
```

**Output:**

```
# Example .env file (values stripped)

API_KEY=
DATABASE_URL=
DEBUG=
JWT_SECRET=
LOG_LEVEL=
NODE_ENV=

# Comments from original file:
# Production environment configuration
```

---

## Validation Rules

### ❌ FAIL (Exit Code 1)

These violations **will fail your CI pipeline**:

| Rule | Description |
|------|-------------|
| **Production Debug Mode** | `NODE_ENV=production` AND `DEBUG=true` |
| **Production Debug Logging** | `NODE_ENV=production` AND `LOG_LEVEL=debug` |
| **Missing Database URL** | `DATABASE_URL` is not defined |
| **Missing JWT Secret (Prod)** | `JWT_SECRET` is missing when `NODE_ENV=production` |
| **Weak Secrets** | Variables containing `PASSWORD`, `SECRET`, or `TOKEN` are empty or < 8 characters |
| **Localhost in Production** | Any value contains `localhost` or `127.0.0.1` when `NODE_ENV=production` |

---

### ⚠️ WARN (Exit Code 0)

These are best-practice violations but won't fail the build:

| Rule | Description |
|------|-------------|
| **Lowercase Variables** | Variable names should be UPPERCASE (e.g., `api_key` → `API_KEY`) |
| **Duplicate Keys** | Same key defined multiple times |
| **Empty Non-Critical Values** | Non-sensitive variables are defined but empty |

---

## CI/CD Integration

### GitHub Actions

```yaml
name: Validate Environment
on: [push, pull_request]

jobs:
  env-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npx env-safe check .env.production
```

### GitLab CI

```yaml
env-safe:
  stage: test
  script:
    - npx env-safe check .env.production
```

---

## Why No Configuration?

**Configuration dilutes safety.**

If every team can disable rules, the tool becomes meaningless. By enforcing a strict, opinionated ruleset, env-safe ensures:

1. **Consistency** across all projects
2. **No bikeshedding** about which rules to enable
3. **Predictable behavior** in CI/CD
4. **Faster adoption** (zero setup required)

If you disagree with a rule, **that's the point**. These rules exist because they prevent real production incidents.

---

## Development

### Build

```bash
npm install
npm run build
```

### Run Locally

```bash
./bin/env-safe check .env
```

### Test

```bash
npm test
```

---

## Contributing

This project does **not** accept feature requests for:
- Custom rules
- Configuration files
- Rule toggles
- Auto-fix functionality

Bug reports and documentation improvements are welcome.

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

---

## Final Note

**This tool is designed to fail CI pipelines before production fails systems.**

If env-safe blocks your deployment, it's doing its job. Fix the issue, don't disable the check.
