#!/usr/bin/env bash
set -euo pipefail
mkdir -p .cache
for tile in N53E023 N53E024 N54E023 N54E024; do
 curl -fL --retry 3 "https://s3.amazonaws.com/elevation-tiles-prod/skadi/${tile:0:3}/$tile.hgt.gz" -o ".cache/$tile.hgt.gz"
done
for country in lithuania belarus; do
 code=lt
 if [[ "$country" == belarus ]]; then code=by; fi
 curl -fL --retry 3 "https://download.geofabrik.de/europe/$country-latest.osm.pbf" -o ".cache/$code.pbf"
 python scripts/extract.py ".cache/$code.pbf" > ".cache/$code.ndjson"
done
python scripts/paths.py .cache/lt.pbf > .cache/paths.ndjson
python scripts/map.py .cache
python scripts/crossings.py .cache/lt.pbf
python scripts/shopfronts.py .cache/lt.pbf
python scripts/grpk_fetch.py .cache
python scripts/enrich_buildings.py .cache
python scripts/utilities.py .cache/lt.pbf .cache/by.pbf
