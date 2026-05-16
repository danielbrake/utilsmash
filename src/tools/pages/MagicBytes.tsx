import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { FileDropZone } from "@/components/FileDropZone";

interface Sig { ext: string; mime: string; bytes: number[]; offset?: number; mask?: number[] }

// Common file magic numbers. Not exhaustive — covers the most-asked formats.
const SIGS: Sig[] = [
  { ext: "png", mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { ext: "jpg", mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { ext: "gif", mime: "image/gif", bytes: [0x47, 0x49, 0x46, 0x38] },
  { ext: "webp", mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 }, // RIFF
  { ext: "bmp", mime: "image/bmp", bytes: [0x42, 0x4d] },
  { ext: "tiff", mime: "image/tiff", bytes: [0x49, 0x49, 0x2a, 0x00] },
  { ext: "tiff", mime: "image/tiff", bytes: [0x4d, 0x4d, 0x00, 0x2a] },
  { ext: "ico", mime: "image/x-icon", bytes: [0x00, 0x00, 0x01, 0x00] },
  { ext: "pdf", mime: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  { ext: "zip", mime: "application/zip", bytes: [0x50, 0x4b, 0x03, 0x04] },
  { ext: "zip", mime: "application/zip", bytes: [0x50, 0x4b, 0x05, 0x06] },
  { ext: "rar", mime: "application/vnd.rar", bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] },
  { ext: "gz", mime: "application/gzip", bytes: [0x1f, 0x8b] },
  { ext: "7z", mime: "application/x-7z-compressed", bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
  { ext: "tar", mime: "application/x-tar", bytes: [0x75, 0x73, 0x74, 0x61, 0x72], offset: 257 },
  { ext: "mp3", mime: "audio/mpeg", bytes: [0x49, 0x44, 0x33] },
  { ext: "wav", mime: "audio/wav", bytes: [0x52, 0x49, 0x46, 0x46] },
  { ext: "flac", mime: "audio/flac", bytes: [0x66, 0x4c, 0x61, 0x43] },
  { ext: "ogg", mime: "audio/ogg", bytes: [0x4f, 0x67, 0x67, 0x53] },
  { ext: "mp4", mime: "video/mp4", bytes: [0x66, 0x74, 0x79, 0x70], offset: 4 },
  { ext: "avi", mime: "video/x-msvideo", bytes: [0x52, 0x49, 0x46, 0x46] },
  { ext: "mkv", mime: "video/x-matroska", bytes: [0x1a, 0x45, 0xdf, 0xa3] },
  { ext: "exe/dll", mime: "application/x-msdownload", bytes: [0x4d, 0x5a] },
  { ext: "elf", mime: "application/x-executable", bytes: [0x7f, 0x45, 0x4c, 0x46] },
  { ext: "class", mime: "application/java-vm", bytes: [0xca, 0xfe, 0xba, 0xbe] },
  { ext: "sqlite", mime: "application/vnd.sqlite3", bytes: [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74] },
  { ext: "wasm", mime: "application/wasm", bytes: [0x00, 0x61, 0x73, 0x6d] },
];

function check(buf: Uint8Array, sig: Sig): boolean {
  const off = sig.offset ?? 0;
  if (buf.length < off + sig.bytes.length) return false;
  for (let i = 0; i < sig.bytes.length; i++) {
    if (sig.mask && (buf[off + i] & sig.mask[i]) !== (sig.bytes[i] & sig.mask[i])) return false;
    if (!sig.mask && buf[off + i] !== sig.bytes[i]) return false;
  }
  return true;
}

function refineRiff(buf: Uint8Array): string | null {
  if (buf.length < 12) return null;
  const tag = String.fromCharCode(...buf.subarray(8, 12));
  if (tag === "WEBP") return "image/webp";
  if (tag === "WAVE") return "audio/wav";
  if (tag === "AVI ") return "video/x-msvideo";
  return null;
}

export default function MagicBytes() {
  const [name, setName] = useState("");
  const [reported, setReported] = useState("");
  const [hex, setHex] = useState("");
  const [matches, setMatches] = useState<Sig[]>([]);

  const onFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setName(f.name);
    setReported(f.type || "(unknown)");
    const buf = new Uint8Array(await f.slice(0, 512).arrayBuffer());
    setHex([...buf.subarray(0, 32)].map((b) => b.toString(16).padStart(2, "0")).join(" "));
    let found = SIGS.filter((s) => check(buf, s));
    const riff = refineRiff(buf);
    if (riff) found = found.filter((s) => s.mime === riff || !["audio/wav", "image/webp", "video/x-msvideo"].includes(s.mime));
    setMatches(found);
  };

  return (
    <ToolShell
      title="Mime / Magic-Byte Detector"
      description="Inspect a file's first bytes to detect its true type."
      about={
        <>
          The browser&apos;s reported MIME type comes from the OS / file extension and lies easily. Magic bytes (the
          first few bytes) are more reliable for non-text formats. Text formats (JSON, CSV, XML) have no magic bytes
          and won&apos;t match here — they need content-based detection.
        </>
      }
    >
      <FileDropZone onFiles={onFiles}>
        <div><strong className="text-foreground">Drop any file</strong> here to inspect its first bytes.</div>
      </FileDropZone>
      {name && (
        <div className="mt-4 space-y-3">
          <div className="rounded-md border bg-card p-3 text-sm">
            <div><span className="text-muted-foreground">File: </span>{name}</div>
            <div><span className="text-muted-foreground">Browser-reported type: </span>{reported}</div>
            <div className="mt-2"><span className="text-muted-foreground">First 32 bytes: </span></div>
            <pre className="mt-1 font-mono-editor text-xs">{hex}</pre>
          </div>
          <div>
            <Label>Detected signatures ({matches.length})</Label>
            <div className="mt-1 space-y-1">
              {matches.length === 0 ? (
                <div className="text-sm text-muted-foreground">No known signature matched the first bytes. (Could be text, JSON, etc.)</div>
              ) : (
                matches.map((m, i) => (
                  <div key={i} className="rounded border bg-card px-3 py-2 text-sm">
                    <span className="font-semibold">{m.ext}</span>
                    <span className="ml-2 text-muted-foreground">{m.mime}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
