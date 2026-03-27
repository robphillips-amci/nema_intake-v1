#!/bin/bash
set -e

echo "🔄 Regenerating all apps..."

APPS=("emergency-mgmt" "brca" "fema-pa")

for app in "${APPS[@]}"; do
  echo ""
  echo "📦 Regenerating $app..."
  npm run generate:app "$app"
done

echo ""
echo "✅ All apps regenerated successfully"
