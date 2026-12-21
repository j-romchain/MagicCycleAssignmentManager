#!/usr/bin/env bash

set -e

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

git config core.hooksPath .githooks
chmod +x .githooks/pre-push
echo "Git hooks configured: $(git config --get core.hooksPath)"
