# Dependency Audit Quick Reference

## 🚀 Quick Commands by Language

### Node.js/JavaScript

```bash
# Security scan
npm audit
npm audit fix

# Check outdated
npm outdated

# Update package
npm update <package>

# Check unused deps
npx depcheck

# Bundle size
npx webpack-bundle-analyzer
```

### Python

```bash
# Security scan
pip install safety
safety check

# Check outdated
pip list --outdated

# Update package
pip install --upgrade <package>

# Check unused deps
pip install pipreqs
pipreqs . --force
```

### Ruby

```bash
# Security scan
gem install bundler-audit
bundle-audit check

# Check outdated
bundle outdated

# Update gem
bundle update <gem>
```

### Go

```bash
# Security scan
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...

# Check outdated
go list -u -m all

# Update deps
go get -u ./...

# Cleanup
go mod tidy
```

### Rust

```bash
# Security scan
cargo install cargo-audit
cargo audit

# Check outdated
cargo install cargo-outdated
cargo outdated

# Update deps
cargo update

# Check unused
cargo install cargo-udeps
cargo +nightly udeps
```

---

## 🎯 Severity Action Matrix

| Severity | Action Timeline | Example |
|----------|----------------|---------|
| **Critical** | Immediate (same day) | Remote code execution vulnerability |
| **High** | 24-48 hours | SQL injection, XSS vulnerabilities |
| **Moderate** | 1 week | DoS, information disclosure |
| **Low** | Next maintenance cycle | Minor security issues |

---

## 📊 Update Strategy

### Semantic Versioning Reminder
```
MAJOR.MINOR.PATCH
  1  .  2  .  3

MAJOR: Breaking changes
MINOR: New features (backward compatible)
PATCH: Bug fixes (backward compatible)
```

### Update Priority

1. **Security patches** (any severity)
2. **Patch updates** (1.2.3 → 1.2.4)
3. **Minor updates** (1.2.0 → 1.3.0)
4. **Major updates** (1.x.x → 2.x.x)

### Testing Checklist

- [ ] Run unit tests
- [ ] Run integration tests
- [ ] Check for deprecation warnings
- [ ] Review changelog for breaking changes
- [ ] Test in staging environment
- [ ] Monitor production after deployment

---

## 🔧 Common Issues & Solutions

### Issue: `npm audit` shows vulnerabilities but `npm audit fix` doesn't work

**Solution:**
```bash
# Try automatic fix
npm audit fix

# Force fix (may introduce breaking changes)
npm audit fix --force

# Manual fix: check which package needs updating
npm audit

# Update specific package
npm update <package>@latest

# If transitive dependency, update parent
npm update <parent-package>
```

### Issue: Python package has security vulnerability

**Solution:**
```bash
# Identify vulnerable package
safety check

# Check what requires it
pip show <package>

# Update to safe version
pip install "<package>>=safe.version.number"

# If it's a transitive dependency, update parent
pip install --upgrade <parent-package>
```

### Issue: Too many dependency updates to review

**Solution:**
1. Enable automated dependency management (Dependabot/Renovate)
2. Auto-merge patch updates
3. Group minor updates weekly
4. Review major updates monthly

### Issue: Conflicting dependency versions

**Solution:**
```bash
# Node.js - check for duplicates
npm dedupe

# Python - use compatible versions
pip install "package>=1.0,<2.0"

# Go - check version constraints
go mod graph | grep <package>
```

---

## 🤖 Automation Setup

### Quick Dependabot Setup

1. Create `.github/dependabot.yml`
2. Add configuration (see our template)
3. Enable security updates in GitHub settings
4. Configure auto-merge for low-risk updates

### Quick Renovate Setup

1. Install Renovate GitHub App
2. Create `renovate.json` (see our template)
3. Configure dashboard and auto-merge
4. Set up branch protection rules

---

## 📈 Metrics to Track

### Weekly
- Number of known vulnerabilities
- Number of outdated packages
- Time since last dependency update

### Monthly
- Total dependency count (direct + transitive)
- Average dependency age
- Bundle size (frontend projects)
- Build time impact

### Quarterly
- Dependency update frequency
- Mean time to patch vulnerabilities
- Percentage of dependencies on latest major version

---

## 🚨 Red Flags

⚠️ **Immediate attention required:**

- Packages with **critical/high CVEs**
- Dependencies **not updated in 2+ years**
- Packages with **active security issues**
- **Unknown or suspicious** packages
- Packages requiring **native compilation** without source
- Dependencies with **no license**
- **Typosquatting** attempts (lodahs vs lodash)

---

## 💡 Pro Tips

1. **Pin exact versions** for critical production dependencies
2. **Use lock files** for reproducible builds
3. **Separate dev and prod** dependencies
4. **Review changelogs** before major updates
5. **Test in CI/CD** before merging updates
6. **Subscribe to security advisories** for critical packages
7. **Use virtual environments** (Python) or node_modules (Node.js)
8. **Run audits in CI/CD** to catch issues early
9. **Set up alerts** for new vulnerabilities
10. **Document custom update policies** in your repo

---

## 🔗 Useful Resources

- [Snyk Vulnerability Database](https://snyk.io/vuln)
- [GitHub Advisory Database](https://github.com/advisories)
- [npm Security Best Practices](https://docs.npmjs.com/packages-and-modules/securing-your-code)
- [OWASP Dependency Check](https://owasp.org/www-project-dependency-check/)
- [Semantic Versioning](https://semver.org/)

---

## 📞 Getting Help

1. Check [DEPENDENCY_AUDIT.md](./DEPENDENCY_AUDIT.md) for detailed guidance
2. Review workflow logs in `.github/workflows/`
3. Run `./scripts/audit-dependencies.sh` for local audit
4. Open an issue with audit reports attached

---

**Last Updated:** 2026-01-14
