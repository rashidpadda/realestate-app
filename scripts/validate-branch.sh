#!/bin/sh

# Allowed branch prefixes
ALLOWED_BRANCHES="^(feature|bugfix|hotfix|release)\/[a-z0-9._-]+$"

# Get current branch
BRANCH_NAME=$(git rev-parse --abbrev-ref HEAD)

if ! echo "$BRANCH_NAME" | grep -Eq "$ALLOWED_BRANCHES"; then
  echo "✖ Invalid branch name: $BRANCH_NAME"
  echo "Allowed patterns: feature/*, bugfix/*, hotfix/*, release/*"
  exit 1
fi

exit 0
