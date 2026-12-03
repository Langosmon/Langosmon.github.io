"""Shrink a PDF whose embedded fonts carry unused data (e.g. a CV exported from
Word with SF Pro: 8 MB of fonts for 3 pages of text). Pages render identically;
only unused font subroutines are dropped. Images are left untouched.

One-time setup (any Python 3):
    python3 -m pip install pikepdf fonttools

Usage:
    python3 tools/shrink_pdf.py files/cv.pdf            # shrinks in place
    python3 tools/shrink_pdf.py in.pdf out.pdf          # writes a new file
"""
import io
import os
import sys

import pikepdf
from fontTools import subset  # noqa: F401  (adds desubroutinize() to CFFFontSet)
from fontTools.cffLib import CFFFontSet


class _NoBBoxRecalc:            # fontTools wants an "otFont"; we only need this flag
    recalcBBoxes = False


def shrink(src, dst):
    pdf = pikepdf.open(src, allow_overwriting_input=True)
    seen, before, after = set(), 0, 0
    for obj in pdf.objects:
        if not isinstance(obj, pikepdf.Dictionary) or obj.get("/Type") != "/FontDescriptor":
            continue
        ff = obj.get("/FontFile3")              # CFF / Type1C fonts (Word, Keynote, Illustrator…)
        if ff is None or ff.objgen in seen:
            continue
        seen.add(ff.objgen)
        data = ff.read_bytes()
        try:
            cff = CFFFontSet()
            cff.decompile(io.BytesIO(data), None)
            cff.desubroutinize()                # inline what is used, drop the rest
            out = io.BytesIO()
            cff.compile(out, _NoBBoxRecalc())
        except Exception as e:                  # leave anything unusual untouched
            print(f"  skipped one font ({e})")
            continue
        new = out.getvalue()
        if len(new) < len(data):
            ff.write(new)
            before += len(data)
            after += len(new)
    pdf.save(dst, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    print(f"fonts: {before / 1e6:.2f} MB -> {after / 1e6:.2f} MB")
    print(f"file:  {os.path.getsize(dst) / 1e6:.2f} MB written to {dst}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else src
    shrink(src, dst)
