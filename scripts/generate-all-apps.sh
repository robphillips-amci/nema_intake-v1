#!/bin/bash
# Generate code for all apps in the monorepo

set -e

APPS_DIR="apps"

# Check if apps directory exists
if [ ! -d "$APPS_DIR" ]; then
  echo "❌ Apps directory not found: $APPS_DIR"
  exit 1
fi

# Find all apps (directories in apps/)
apps=$(find "$APPS_DIR" -mindepth 1 -maxdepth 1 -type d -exec basename {} \;)

if [ -z "$apps" ]; then
  echo "⚠️  No apps found in $APPS_DIR"
  exit 0
fi

echo "Found apps: $apps"
echo ""

# Generate code for each app
for app in $apps; do
  echo "================================================"
  echo "Generating code for: $app"
  echo "================================================"

  echo "→ Generating OpenAPI specs..."
  npm run generate:openapi "$app"

  echo "→ Generating routes..."
  npm run generate:routes "$app"

  echo "→ Generating schemas..."
  npm run generate:schemas "$app"

  echo "→ Generating migrations..."
  npm run generate:migrations "$app"

  echo "→ Generating repositories..."
  npm run generate:repositories "$app"

  echo "→ Generating runtime..."
  npm run generate:runtime "$app"

  echo "→ Generating custom hooks..."
  npm run generate:hooks "$app"

  echo "→ Generating tests..."
  npm run generate:tests "$app"

  echo "✅ Generation complete for $app"
  echo ""
done

echo "================================================"
echo "✅ All apps generated successfully"
echo "================================================"
