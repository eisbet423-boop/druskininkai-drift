"""Build byte offsets into the existing gzip member. Run in V9 after packing."""
import re,gzip,json
from pathlib import Path
src=Path("game/GIS")
data=gzip.decompress((src/"common.dat").read_bytes()[4:])
offset=data.index(b'"shapes":')
spans={m[1].decode():list(m.span(2)) for m in re.finditer(rb'"([0-9a-f]{16})":"([^"]+)"',data[:offset])}
assert set(spans)==set(json.loads(data)["textures"])
assert json.loads(b'{'+data[offset:])["shapes"]
(src/"ranges.json").write_text(json.dumps([offset,spans],separators=(',',':')))
print(len(data),len(spans))
