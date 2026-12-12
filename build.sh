#!/bin/sh
# Minify assets after editing site.css / site.js:  sh build.sh
# Uses a local esbuild if ESBUILD is set or one is on PATH, otherwise npx.
set -e
cd "$(dirname "$0")"
if [ -n "$ESBUILD" ]; then E="$ESBUILD"; elif command -v esbuild >/dev/null 2>&1; then E=esbuild; else E="npx --yes esbuild@0.25"; fi
$E assets/css/site.css --minify --outfile=assets/css/site.min.css --log-level=warning
$E assets/js/site.js --minify --target=es2017 --outfile=assets/js/site.min.js --log-level=warning
echo "Built site.min.css and site.min.js"
# Cache-busting: stamp index.html links with a content hash so browsers fetch fresh files after each change
V=$(cat assets/css/site.min.css assets/js/site.min.js | shasum | cut -c1-10)
sed -i.bak -E "s#assets/css/site\.min\.css(\?v=[a-z0-9]+)?#assets/css/site.min.css?v=$V#; s#assets/js/site\.min\.js(\?v=[a-z0-9]+)?#assets/js/site.min.js?v=$V#" index.html && rm -f index.html.bak
echo "Stamped version $V"
