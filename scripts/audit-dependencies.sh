#!/bin/bash

# Dependency Audit Script
# Automatically detects project type and runs appropriate dependency audits

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Dependency Audit Tool${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print section header
print_section() {
    echo ""
    echo -e "${YELLOW}>>> $1${NC}"
    echo "----------------------------------------"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error
print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Function to print warning
print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Detect project type
PROJECT_TYPE=""

if [ -f "package.json" ]; then
    PROJECT_TYPE="nodejs"
    print_success "Detected Node.js project"
elif [ -f "requirements.txt" ] || [ -f "setup.py" ] || [ -f "pyproject.toml" ]; then
    PROJECT_TYPE="python"
    print_success "Detected Python project"
elif [ -f "Gemfile" ]; then
    PROJECT_TYPE="ruby"
    print_success "Detected Ruby project"
elif [ -f "go.mod" ]; then
    PROJECT_TYPE="go"
    print_success "Detected Go project"
elif [ -f "Cargo.toml" ]; then
    PROJECT_TYPE="rust"
    print_success "Detected Rust project"
elif [ -f "composer.json" ]; then
    PROJECT_TYPE="php"
    print_success "Detected PHP project"
else
    print_error "No dependency files found!"
    echo "Supported files: package.json, requirements.txt, Gemfile, go.mod, Cargo.toml, composer.json"
    exit 1
fi

echo ""

# Node.js Audit
if [ "$PROJECT_TYPE" = "nodejs" ]; then
    print_section "Node.js Dependency Audit"

    # Check for package manager
    if [ -f "package-lock.json" ]; then
        PKG_MGR="npm"
    elif [ -f "yarn.lock" ]; then
        PKG_MGR="yarn"
    elif [ -f "pnpm-lock.yaml" ]; then
        PKG_MGR="pnpm"
    else
        PKG_MGR="npm"
    fi

    print_success "Using package manager: $PKG_MGR"
    echo ""

    # Security Audit
    print_section "Security Vulnerabilities"
    if [ "$PKG_MGR" = "npm" ]; then
        npm audit --json > audit-report.json 2>/dev/null || true
        npm audit || print_warning "Vulnerabilities found - check above"
    elif [ "$PKG_MGR" = "yarn" ]; then
        yarn audit --json > audit-report.json 2>/dev/null || true
        yarn audit || print_warning "Vulnerabilities found - check above"
    elif [ "$PKG_MGR" = "pnpm" ]; then
        pnpm audit --json > audit-report.json 2>/dev/null || true
        pnpm audit || print_warning "Vulnerabilities found - check above"
    fi
    echo ""

    # Outdated Packages
    print_section "Outdated Packages"
    if [ "$PKG_MGR" = "npm" ]; then
        npm outdated || true
    elif [ "$PKG_MGR" = "yarn" ]; then
        yarn outdated || true
    elif [ "$PKG_MGR" = "pnpm" ]; then
        pnpm outdated || true
    fi
    echo ""

    # Check for unused dependencies
    print_section "Checking for Unused Dependencies"
    if command_exists depcheck; then
        depcheck --json > depcheck-report.json 2>/dev/null || true
        depcheck
    else
        print_warning "depcheck not installed. Install with: npm install -g depcheck"
    fi
    echo ""

    # Dependency tree depth
    print_section "Dependency Statistics"
    if [ -d "node_modules" ]; then
        TOTAL_DEPS=$(find node_modules -maxdepth 1 -type d | wc -l)
        echo "Total installed packages: $TOTAL_DEPS"

        if [ "$PKG_MGR" = "npm" ]; then
            DIRECT_DEPS=$(node -pe "Object.keys(require('./package.json').dependencies || {}).length + Object.keys(require('./package.json').devDependencies || {}).length" 2>/dev/null || echo "0")
            echo "Direct dependencies: $DIRECT_DEPS"
            echo "Transitive dependencies: $((TOTAL_DEPS - DIRECT_DEPS))"
        fi
    else
        print_warning "node_modules not found. Run 'npm install' first to see dependency statistics."
    fi

# Python Audit
elif [ "$PROJECT_TYPE" = "python" ]; then
    print_section "Python Dependency Audit"

    # Check if in virtual environment
    if [ -z "$VIRTUAL_ENV" ]; then
        print_warning "Not in a virtual environment. Results may include system packages."
    else
        print_success "Virtual environment detected: $VIRTUAL_ENV"
    fi
    echo ""

    # Security Audit
    print_section "Security Vulnerabilities"
    if command_exists safety; then
        safety check --json > safety-report.json 2>/dev/null || true
        safety check || print_warning "Vulnerabilities found - check above"
    else
        print_warning "safety not installed. Install with: pip install safety"
    fi

    if command_exists pip-audit; then
        pip-audit --format json > pip-audit-report.json 2>/dev/null || true
        pip-audit || print_warning "Vulnerabilities found - check above"
    else
        print_warning "pip-audit not installed. Install with: pip install pip-audit"
    fi
    echo ""

    # Outdated Packages
    print_section "Outdated Packages"
    pip list --outdated
    echo ""

    # Dependency Statistics
    print_section "Dependency Statistics"
    TOTAL_DEPS=$(pip list --format=freeze | wc -l)
    echo "Total installed packages: $TOTAL_DEPS"

# Ruby Audit
elif [ "$PROJECT_TYPE" = "ruby" ]; then
    print_section "Ruby Dependency Audit"

    # Security Audit
    print_section "Security Vulnerabilities"
    if command_exists bundle-audit; then
        bundle-audit check || print_warning "Vulnerabilities found - check above"
    else
        print_warning "bundle-audit not installed. Install with: gem install bundler-audit"
    fi
    echo ""

    # Outdated Packages
    print_section "Outdated Gems"
    bundle outdated || true
    echo ""

# Go Audit
elif [ "$PROJECT_TYPE" = "go" ]; then
    print_section "Go Dependency Audit"

    # Security Audit
    print_section "Security Vulnerabilities"
    if command_exists govulncheck; then
        govulncheck ./... || print_warning "Vulnerabilities found - check above"
    else
        print_warning "govulncheck not installed. Install with: go install golang.org/x/vuln/cmd/govulncheck@latest"
    fi
    echo ""

    # Outdated Packages
    print_section "Available Updates"
    go list -u -m all || true
    echo ""

    # Cleanup unused
    print_section "Checking for Unused Dependencies"
    echo "Running go mod tidy..."
    go mod tidy
    print_success "Cleaned up unused dependencies"

# Rust Audit
elif [ "$PROJECT_TYPE" = "rust" ]; then
    print_section "Rust Dependency Audit"

    # Security Audit
    print_section "Security Vulnerabilities"
    if command_exists cargo-audit; then
        cargo audit --json > cargo-audit-report.json 2>/dev/null || true
        cargo audit || print_warning "Vulnerabilities found - check above"
    else
        print_warning "cargo-audit not installed. Install with: cargo install cargo-audit"
    fi
    echo ""

    # Outdated Packages
    print_section "Outdated Crates"
    if command_exists cargo-outdated; then
        cargo outdated
    else
        print_warning "cargo-outdated not installed. Install with: cargo install cargo-outdated"
    fi
    echo ""

# PHP Audit
elif [ "$PROJECT_TYPE" = "php" ]; then
    print_section "PHP Dependency Audit"

    # Security Audit
    print_section "Security Vulnerabilities"
    if command_exists local-php-security-checker; then
        local-php-security-checker || print_warning "Vulnerabilities found - check above"
    else
        print_warning "local-php-security-checker not installed."
    fi
    echo ""

    # Outdated Packages
    print_section "Outdated Packages"
    composer outdated || true
    echo ""
fi

# Generate Summary Report
print_section "Audit Summary"
echo "Audit completed at: $(date)"
echo "Project type: $PROJECT_TYPE"
echo ""
echo "Report files generated:"
ls -lh *-report.json 2>/dev/null || echo "No JSON reports generated"
echo ""
print_success "Audit complete!"
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Review vulnerabilities and update affected packages"
echo "2. Update outdated packages (test thoroughly!)"
echo "3. Remove unused dependencies"
echo "4. Check bundle/binary size if applicable"
echo -e "${BLUE}========================================${NC}"
