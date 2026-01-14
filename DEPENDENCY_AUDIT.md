# Dependency Audit Framework

## Overview
This document provides a comprehensive framework for auditing dependencies across different project types, checking for outdated packages, security vulnerabilities, and unnecessary bloat.

## Pre-Project Setup Recommendations

### 1. Choose Your Dependency Management Strategy

#### For Node.js/JavaScript Projects
- **Use `package-lock.json` or `yarn.lock`** for reproducible builds
- **Consider using `pnpm`** for better disk space efficiency and stricter dependency resolution
- **Enable `engines` field** in package.json to enforce Node version requirements

#### For Python Projects
- **Use virtual environments** (venv, virtualenv, or conda)
- **Pin dependencies** with `requirements.txt` or use `poetry`/`pipenv` for better dependency resolution
- **Separate dev and production dependencies**

#### For Ruby Projects
- **Use Bundler** with Gemfile.lock for reproducible builds
- **Specify Ruby version** in Gemfile

#### For Go Projects
- **Use Go modules** (go.mod/go.sum)
- **Leverage Go's minimal version selection** algorithm

#### For Rust Projects
- **Use Cargo.toml with semantic versioning**
- **Leverage Cargo.lock** for reproducible builds

---

## Dependency Audit Checklist

### Phase 1: Outdated Packages

#### Node.js/JavaScript
```bash
# Check for outdated packages
npm outdated

# Interactive update tool
npx npm-check-updates -i

# Check with specific ranges
npx npm-check-updates --target minor
npx npm-check-updates --target patch

# Alternative: use yarn
yarn outdated
```

#### Python
```bash
# Check outdated packages
pip list --outdated

# Using pip-review
pip install pip-review
pip-review --local --interactive

# Using poetry
poetry show --outdated
```

#### Ruby
```bash
# Check outdated gems
bundle outdated

# Update specific gem
bundle update <gem-name>
```

#### Go
```bash
# Check for available updates
go list -u -m all

# Update dependencies
go get -u ./...
```

#### Rust
```bash
# Check for outdated dependencies
cargo outdated

# Update dependencies
cargo update
```

---

### Phase 2: Security Vulnerabilities

#### Node.js/JavaScript
```bash
# Built-in npm audit
npm audit
npm audit fix
npm audit fix --force  # Use with caution

# Yarn audit
yarn audit
yarn audit --level moderate

# Third-party tools
npx snyk test
npx audit-ci --moderate
```

**Recommended Tools:**
- **Snyk** - https://snyk.io
- **npm audit** - Built-in
- **Socket Security** - Real-time supply chain protection
- **Dependabot** - GitHub's automated dependency updates

#### Python
```bash
# Using safety
pip install safety
safety check
safety check --json

# Using pip-audit
pip install pip-audit
pip-audit

# Using bandit for code security
pip install bandit
bandit -r .
```

**Recommended Tools:**
- **Safety** - Database of insecure Python packages
- **pip-audit** - PyPA's official audit tool
- **Snyk** - Multi-language security scanner

#### Ruby
```bash
# Using bundler-audit
gem install bundler-audit
bundle-audit check
bundle-audit update

# Using brakeman for Rails
gem install brakeman
brakeman
```

#### Go
```bash
# Using govulncheck
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...

# Using nancy (for go.sum)
go list -json -m all | nancy sleuth
```

#### Rust
```bash
# Using cargo-audit
cargo install cargo-audit
cargo audit
cargo audit fix
```

---

### Phase 3: Unnecessary Bloat Analysis

#### Identifying Bloat

**Node.js/JavaScript:**
```bash
# Analyze bundle size
npx webpack-bundle-analyzer

# Check dependency tree
npm ls
npm ls --depth=0  # Top-level only

# Find duplicate dependencies
npx npm-check --skip-unused

# Analyze package size
npx cost-of-modules
npx package-size <package-name>

# Check for unused dependencies
npx depcheck
npx unimported
```

**Python:**
```bash
# List installed packages and sizes
pip list --format=columns

# Find unused dependencies
pip install pipreqs
pipreqs . --force

# Compare with current requirements
pip install pip-check
pip-check
```

**Ruby:**
```bash
# Analyze gem dependencies
bundle viz --format=png

# Check for unused gems
gem install bundler-leak
bundler-leak check
```

**Go:**
```bash
# Analyze dependencies
go mod graph
go mod why <package>

# Remove unused dependencies
go mod tidy
```

**Rust:**
```bash
# Analyze binary size
cargo bloat --release

# Check unused dependencies
cargo install cargo-udeps
cargo +nightly udeps

# Analyze compile times
cargo build --timings
```

---

## Common Dependency Antipatterns to Avoid

### 1. **Transitive Dependency Hell**
- **Problem:** Deep dependency trees with conflicting versions
- **Solution:** Use flat dependency structures when possible, audit transitive dependencies

### 2. **Pinning to Exact Versions Unnecessarily**
- **Problem:** `"lodash": "4.17.21"` instead of `"^4.17.21"`
- **Solution:** Use semver ranges for non-breaking updates, pin exact versions only for critical security

### 3. **Including Dev Dependencies in Production**
- **Problem:** Build tools, test frameworks in production bundles
- **Solution:** Separate devDependencies, use `--production` flag for installs

### 4. **Unused Dependencies**
- **Problem:** Dependencies that were needed during development but are no longer used
- **Solution:** Regular audits with `depcheck`, `pipreqs`, etc.

### 5. **Duplicate Dependencies**
- **Problem:** Multiple versions of same package in dependency tree
- **Solution:** Use `npm dedupe`, update to compatible versions

### 6. **Large Dependencies for Small Features**
- **Problem:** Adding moment.js (entire library) when only need date formatting
- **Solution:** Use smaller alternatives (date-fns, dayjs) or native APIs

### 7. **Unmaintained Dependencies**
- **Problem:** Using packages that haven't been updated in years
- **Solution:** Check npm/GitHub for last update, find actively maintained alternatives

---

## Recommended Alternatives for Bloated Packages

### JavaScript/Node.js

| Heavy Package | Lighter Alternative | Size Reduction |
|---------------|-------------------|----------------|
| moment.js (329 KB) | date-fns (78 KB) or dayjs (7 KB) | ~95-97% |
| lodash (full, 531 KB) | lodash-es (per-method) or native ES6+ | ~80-100% |
| request (deprecated) | axios (13 KB) or native fetch | ~95% |
| jquery (87 KB) | Native DOM APIs or cash (6 KB) | ~93% |
| axios (13 KB) | ky (11 KB) or native fetch | ~15-100% |
| commander (full) | yargs-parser or minimist | ~60% |

### Python

| Heavy Package | Lighter Alternative | Use Case |
|---------------|-------------------|----------|
| pandas (entire lib) | polars or csv module | Simple CSV operations |
| requests (full) | httpx or urllib | Simple HTTP requests |
| numpy (full array ops) | built-in array module | Simple numeric arrays |

---

## Automated Dependency Management

### GitHub Dependabot Configuration
Create `.github/dependabot.yml`:

```yaml
version: 2
updates:
  # Enable version updates for npm
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    reviewers:
      - "your-team"
    assignees:
      - "dependency-reviewer"
    labels:
      - "dependencies"
    versioning-strategy: increase

  # Enable security updates
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "daily"
    open-pull-requests-limit: 5
```

### Renovate Configuration
Create `renovate.json`:

```json
{
  "extends": ["config:base"],
  "dependencyDashboard": true,
  "schedule": ["before 5am on Monday"],
  "packageRules": [
    {
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "all non-major dependencies",
      "groupSlug": "all-minor-patch",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["major"],
      "labels": ["major-update"],
      "automerge": false
    }
  ],
  "vulnerabilityAlerts": {
    "labels": ["security"],
    "assignees": ["@security-team"]
  }
}
```

---

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/dependency-audit.yml`:

```yaml
name: Dependency Audit

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    # Run every Monday at 9 AM UTC
    - cron: '0 9 * * 1'

jobs:
  audit:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run npm audit
        run: npm audit --audit-level=moderate
        continue-on-error: true

      - name: Check for outdated packages
        run: npx npm-check-updates

      - name: Run Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

      - name: Check for unused dependencies
        run: npx depcheck
```

---

## Monthly Dependency Audit Routine

### Week 1: Security Focus
1. Run security scanners (`npm audit`, `safety check`, etc.)
2. Review and patch critical/high vulnerabilities
3. Update dependencies with known CVEs

### Week 2: Update Check
1. Check for outdated packages
2. Read changelogs for major updates
3. Plan update strategy (patch → minor → major)

### Week 3: Bloat Analysis
1. Run bundle size analysis
2. Check for unused dependencies
3. Identify opportunities for lighter alternatives

### Week 4: Cleanup
1. Remove unused dependencies
2. Deduplicate packages
3. Update documentation

---

## Key Metrics to Track

1. **Total Dependency Count**
   - Direct dependencies
   - Transitive dependencies
   - Growth over time

2. **Security Posture**
   - Number of known vulnerabilities
   - Time to patch (mean time to remediate)
   - Vulnerability severity distribution

3. **Freshness**
   - Average age of dependencies
   - Percentage of outdated packages
   - Number of major versions behind

4. **Bundle Size** (for frontend projects)
   - Total bundle size
   - Size per dependency
   - Largest contributors

5. **Maintenance Health**
   - Last update date for each dependency
   - Number of active maintainers
   - GitHub stars/downloads (popularity indicator)

---

## Red Flags to Watch For

- Dependencies with **no updates in 2+ years**
- Packages with **known security vulnerabilities**
- Dependencies with **very few downloads** (potential supply chain risk)
- Packages with **no license** or restrictive licenses
- Dependencies that **require native compilation** (unless necessary)
- Packages with **many open security issues** on GitHub
- Dependencies from **unknown or untrusted sources**
- **Typosquatting** packages (similar names to popular packages)

---

## Tools Summary by Language

### Node.js/JavaScript
- `npm audit` / `yarn audit` - Security scanning
- `npm outdated` - Version checking
- `depcheck` - Unused dependency detection
- `webpack-bundle-analyzer` - Bundle size analysis
- `npm-check-updates` - Interactive updates
- Snyk, Socket, Dependabot - Continuous monitoring

### Python
- `safety` - Security scanning
- `pip-audit` - Official PyPA audit tool
- `pip list --outdated` - Version checking
- `pipreqs` - Unused dependency detection
- `pip-review` - Interactive updates

### Ruby
- `bundler-audit` - Security scanning
- `bundle outdated` - Version checking
- `brakeman` - Rails security scanner

### Go
- `govulncheck` - Security scanning
- `go list -u -m all` - Version checking
- `go mod tidy` - Cleanup unused

### Rust
- `cargo-audit` - Security scanning
- `cargo outdated` - Version checking
- `cargo-udeps` - Unused dependency detection
- `cargo bloat` - Binary size analysis

---

## Conclusion

Regular dependency auditing is crucial for:
- **Security:** Protecting against known vulnerabilities
- **Performance:** Minimizing bundle sizes and load times
- **Maintainability:** Keeping dependencies up-to-date and compatible
- **Cost:** Reducing technical debt and future refactoring effort

**Recommended Frequency:**
- Security scans: **Daily** (automated in CI/CD)
- Outdated checks: **Weekly** (automated PR reviews)
- Bloat analysis: **Monthly** (manual review)
- Full audit: **Quarterly** (comprehensive review)

Start with automated tools, gradually build comprehensive coverage, and make dependency management a regular part of your development workflow.
