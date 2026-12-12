#!/bin/sh
# Minify assets after editing site.css / site.js:  sh build.sh
set -e
cd "$(dirname "$0")"
npx --yes esbuild@0.25 assets/css/site.css --minify --outfile=assets/css/site.min.css --log-level=warning
npx --yes esbuild@0.25 assets/js/site.js --minify --target=es2017 --outfile=assets/js/site.min.js --log-level=warning
echo "Built site.min.css and site.min.js"
