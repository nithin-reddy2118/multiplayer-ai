#!/bin/bash
# MULTIPLAYER AI - Standalone GitHub Push Helper
# Usage:
#   ./push_to_github.sh <GITHUB_REPO_URL_OR_TOKEN> [TARGET_BRANCH]
#
# Examples:
#   ./push_to_github.sh https://github.com/your-username/cbtc-railops.git main
#   ./push_to_github.sh ghp_yourPersonalAccessToken@github.com/your-username/cbtc-railops.git main

set -e

REPO_INPUT="$1"
BRANCH="${2:-main}"

if [ -z "$REPO_INPUT" ]; then
  echo "=========================================================="
  echo "MULTIPLAYER AI - GitHub Push Helper"
  echo "=========================================================="
  echo "Usage: ./push_to_github.sh <REPO_URL_OR_AUTHENTICATED_URL> [BRANCH]"
  echo ""
  echo "Examples:"
  echo "  1) Standard HTTPS (with Git credential manager or SSH):"
  echo "     ./push_to_github.sh https://github.com/your-username/CBTC-RailOps.git main"
  echo ""
  echo "  2) With GitHub Personal Access Token (PAT):"
  echo "     ./push_to_github.sh https://oauth2:YOUR_PAT@github.com/your-username/CBTC-RailOps.git main"
  echo ""
  echo "  3) SSH URL:"
  echo "     ./push_to_github.sh git@github.com:your-username/CBTC-RailOps.git main"
  echo "=========================================================="
  exit 1
fi

echo "==> Configuring Git safe directory..."
git config --global --add safe.directory '*'

echo "==> Checking git status..."
git status

echo "==> Setting remote origin..."
if git remote | grep -q "^origin$"; then
  git remote set-url origin "$REPO_INPUT"
else
  git remote add origin "$REPO_INPUT"
fi

echo "==> Ensuring branch is $BRANCH..."
git branch -M "$BRANCH"

echo "==> Pushing to origin $BRANCH..."
git push -u origin "$BRANCH"

echo "==> Push completed successfully to $BRANCH!"
