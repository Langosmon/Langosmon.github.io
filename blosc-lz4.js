// ============================================================================
// blosc-lz4.js — tiny, dependency-free decoder for Blosc1 frames compressed
// with LZ4 (+ optional byte shuffle), the format Zarr v2 stores such as
// Google's ARCO-ERA5 use. Exposes window.bloscDecode(Uint8Array) -> Uint8Array.
// Verified byte-for-byte against numcodecs.Blosc().decode on ERA5 chunks.
// Not supported (throws): bit-shuffle, codecs other than LZ4.
// ============================================================================
(function () {
  "use strict";

  // LZ4 block format: sequences of [token][literals][offset][match]
  function lz4Block(src, sp, send, dst, dp, dend) {
    while (sp < send) {
      const token = src[sp++];
      let lit = token >>> 4;
      if (lit === 15) { let b; do { b = src[sp++]; lit += b; } while (b === 255); }
      dst.set(src.subarray(sp, sp + lit), dp);   // literals
      sp += lit; dp += lit;
      if (sp >= send) break;                     // last sequence has no match
      const off = src[sp] | (src[sp + 1] << 8);
      sp += 2;
      let len = token & 15;
      if (len === 15) { let b; do { b = src[sp++]; len += b; } while (b === 255); }
      len += 4;
      let mp = dp - off;
      if (off >= len) { dst.copyWithin(dp, mp, mp + len); dp += len; }
      else { for (let k = 0; k < len; k++) dst[dp++] = dst[mp++]; }   // overlapping copy
    }
    if (dp !== dend) throw new Error("lz4: size mismatch");
  }

  function bloscDecode(src) {
    const dv = new DataView(src.buffer, src.byteOffset, src.byteLength);
    const flags = src[2], typesize = src[3];
    const nbytes = dv.getInt32(4, true), blocksize = dv.getInt32(8, true);
    const out = new Uint8Array(nbytes);
    if (flags & 0x02) { out.set(src.subarray(16, 16 + nbytes)); return out; }   // memcpyed
    if (flags & 0x04) throw new Error("blosc: bit-shuffle not supported");
    const codec = flags >> 5;
    if (codec !== 1) throw new Error("blosc: only LZ4 is supported (codec " + codec + ")");
    const shuffle = flags & 0x01, dontSplit = (flags & 0x10) !== 0;
    const nblocks = Math.ceil(nbytes / blocksize), leftover = nbytes % blocksize;
    const tmp = shuffle ? new Uint8Array(blocksize) : null;
    for (let j = 0; j < nblocks; j++) {
      const bsize = (j === nblocks - 1 && leftover) ? leftover : blocksize;
      const isLeft = j === nblocks - 1 && leftover > 0;
      const nsplits = (!dontSplit && !isLeft) ? typesize : 1;
      const neblock = bsize / nsplits;
      let sp = dv.getInt32(16 + 4 * j, true);
      const dst = shuffle ? tmp : out, base = shuffle ? 0 : j * blocksize;
      for (let s = 0; s < nsplits; s++) {
        const csize = dv.getInt32(sp, true);
        sp += 4;
        const dp = base + s * neblock;
        if (csize === neblock) dst.set(src.subarray(sp, sp + csize), dp);   // stored raw
        else lz4Block(src, sp, sp + csize, dst, dp, dp + neblock);
        sp += csize;
      }
      if (shuffle) {                                // undo byte shuffle within the block
        const n = Math.floor(bsize / typesize), o = j * blocksize;
        for (let b = 0; b < typesize; b++) {
          const plane = b * n;
          for (let i = 0; i < n; i++) out[o + i * typesize + b] = tmp[plane + i];
        }
        for (let r = n * typesize; r < bsize; r++) out[o + r] = tmp[r];   // tail bytes
      }
    }
    return out;
  }

  if (typeof window !== "undefined") window.bloscDecode = bloscDecode;
  if (typeof module !== "undefined") module.exports = bloscDecode;
})();
