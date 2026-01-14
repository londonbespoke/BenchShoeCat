# BenchShoeCat

## Dependency Audit Framework

This repository includes a comprehensive dependency audit framework for managing and monitoring dependencies across multiple programming languages and ecosystems.

## Quick Start

### 1. Run Manual Audit

The audit script automatically detects your project type and runs appropriate checks:

```bash
# Make the script executable
chmod +x scripts/audit-dependencies.sh

# Run the audit
./scripts/audit-dependencies.sh
```

### 2. Set Up Automated Audits

The GitHub Actions workflow (`.github/workflows/dependency-audit.yml`) automatically:
- Runs on every push and pull request
- Performs scheduled weekly audits (Mondays at 9 AM UTC)
- Creates issues for critical vulnerabilities (on scheduled runs)
- Uploads detailed audit reports as artifacts

### 3. Enable Automated Dependency Updates

Choose one of the following:

#### Option A: GitHub Dependabot (GitHub-native)
Create `.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: "npm" # or "pip", "bundler", "cargo", "gomod", etc.
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
```

#### Option B: Renovate (More configurable)
Create `renovate.json`:

```json
{
  "extends": ["config:base"],
  "dependencyDashboard": true,
  "schedule": ["before 5am on Monday"]
}
```

## Supported Languages

- ✅ **Node.js/JavaScript** - npm, yarn, pnpm
- ✅ **Python** - pip, poetry, pipenv
- ✅ **Ruby** - bundler
- ✅ **Go** - go modules
- ✅ **Rust** - cargo
- ✅ **PHP** - composer

## Features

### Security Vulnerability Scanning
- Identifies known CVEs in dependencies
- Checks against multiple security databases
- Provides severity ratings and remediation advice

### Outdated Package Detection
- Compares installed versions with latest releases
- Respects semantic versioning
- Highlights breaking vs. non-breaking updates

### Bloat Analysis
- Detects unused dependencies
- Identifies duplicate packages
- Recommends lighter alternatives for heavy packages

### Automated Reporting
- JSON reports for machine parsing
- Human-readable console output
- CI/CD integration with artifact uploads

## Documentation

- **[DEPENDENCY_AUDIT.md](./DEPENDENCY_AUDIT.md)** - Complete dependency audit guide
  - Detailed checklist for each language
  - Common antipatterns to avoid
  - Recommended tools and alternatives
  - Best practices and monthly audit routines

## Project Structure

```
.
├── .github/
│   └── workflows/
│       └── dependency-audit.yml    # Automated CI/CD audit workflow
├── scripts/
│   └── audit-dependencies.sh       # Manual audit script
├── DEPENDENCY_AUDIT.md             # Comprehensive audit documentation
└── README.md                       # This file
```

## Usage Examples

### Node.js Project

```bash
# Install dependencies
npm install

# Run audit
./scripts/audit-dependencies.sh

# Or use npm directly
npm audit
npm outdated
npx depcheck
```

### Python Project

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run audit
./scripts/audit-dependencies.sh

# Or use tools directly
pip install safety pip-audit
safety check
pip-audit
pip list --outdated
```

### Go Project

```bash
# Run audit
./scripts/audit-dependencies.sh

# Or use tools directly
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...
go list -u -m all
go mod tidy
```

### Rust Project

```bash
# Run audit
./scripts/audit-dependencies.sh

# Or use tools directly
cargo install cargo-audit cargo-outdated
cargo audit
cargo outdated
```

## Audit Schedule

Recommended audit frequencies:

- **Daily** (automated): Security vulnerability scans
- **Weekly** (automated): Outdated package checks
- **Monthly** (manual): Bloat analysis and cleanup
- **Quarterly** (manual): Comprehensive review and strategy planning

## Interpreting Results

### Security Vulnerabilities

- **Critical/High**: Update immediately
- **Moderate**: Plan update within 1 week
- **Low**: Update in next regular maintenance cycle

### Outdated Packages

- **Patch updates** (x.x.1 → x.x.2): Safe to update
- **Minor updates** (x.1.x → x.2.x): Review changelog, usually safe
- **Major updates** (1.x.x → 2.x.x): Breaking changes likely, test thoroughly

### Unused Dependencies

- Remove if truly unused
- Consider if it's a peer dependency or runtime requirement
- Check if it's used in CI/CD or scripts

## Contributing

When adding new dependencies:

1. ✅ Check if a native/built-in alternative exists
2. ✅ Verify the package is actively maintained
3. ✅ Review security audit reports
4. ✅ Consider bundle size impact
5. ✅ Check license compatibility
6. ✅ Pin to specific versions for critical dependencies

## Continuous Improvement

This framework is designed to evolve with your project:

1. **Monitor metrics** - Track dependency count, vulnerability count, and bundle size over time
2. **Refine policies** - Adjust update frequencies based on your risk tolerance
3. **Automate more** - Add auto-merge for low-risk updates
4. **Stay informed** - Subscribe to security advisories for your dependencies

## Resources

- [OWASP Dependency Check](https://owasp.org/www-project-dependency-check/)
- [Snyk Vulnerability Database](https://snyk.io/vuln)
- [GitHub Advisory Database](https://github.com/advisories)
- [npm Security Best Practices](https://docs.npmjs.com/packages-and-modules/securing-your-code)

## License

[Your License Here]

---

**Last Updated:** 2026-01-14

For questions or issues with the dependency audit framework, please open an issue.
