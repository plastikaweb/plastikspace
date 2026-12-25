#!/bin/bash

echo "🚀 Starting deep monorepo cleanup for AI optimization..."

# 1. Delete tool caches and compilation
rm -rf .angular/cache
rm -rf .nx/cache
rm -rf .nx/workspace-data

# 2. Delete all logs that we detected at the root
rm -f *.log
rm -f firestore-debug.log
rm -f pglite-debug.log
rm -f ui-debug.log

# 3. Delete distribution and coverage folders
rm -rf dist/
rm -rf coverage/
rm -rf tmp/

echo "✅ Monorepo cleaned! Editors and agents now index only the source code."