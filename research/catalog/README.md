# Building evidence catalog (V3)
Reassemble the gzip CSV: `cat buildings-v3.csv.gz.part-* > buildings-v3.csv.gz`.
Every row describes a rendered footprint, source ID, coordinate, recorded height statistics (when available), actual source tags, inferred geometry settings and provenance. Eave/peak heights are quantile-based estimates; original measured percentiles are separate. See public/NOTICES.txt for sources and licenses.
