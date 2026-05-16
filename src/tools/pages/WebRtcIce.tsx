import { useRef, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Candidate { time: number; raw: string; type?: string; address?: string; port?: string; protocol?: string }

const DEFAULT_STUN = "stun:stun.l.google.com:19302";

function parse(c: string): Partial<Candidate> {
  // typical line: candidate:842163049 1 udp 1677729535 192.168.1.7 60000 typ srflx raddr 0.0.0.0 rport 0 generation 0
  const parts = c.split(/\s+/);
  return {
    protocol: parts[2],
    address: parts[4],
    port: parts[5],
    type: parts[7],
  };
}

export default function WebRtcIce() {
  const [stun, setStun] = useState(DEFAULT_STUN);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  const gather = async () => {
    pcRef.current?.close();
    setCandidates([]);
    setErr(null);
    setBusy(true);
    try {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: stun }] });
      pcRef.current = pc;
      pc.createDataChannel("probe");
      pc.onicecandidate = (e) => {
        if (e.candidate && e.candidate.candidate) {
          setCandidates((prev) => [...prev, { time: performance.now(), raw: e.candidate!.candidate, ...parse(e.candidate!.candidate) }]);
        }
      };
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === "complete") setBusy(false);
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      // safety timeout
      setTimeout(() => setBusy(false), 5000);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
      setBusy(false);
    }
  };

  const COLORS: Record<string, string> = {
    host: "bg-emerald-500/15 text-emerald-300",
    srflx: "bg-sky-500/15 text-sky-300",
    prflx: "bg-violet-500/15 text-violet-300",
    relay: "bg-amber-500/15 text-amber-300",
  };

  return (
    <ToolShell
      title="WebRTC ICE Inspector"
      description="Probe what ICE candidates your browser produces — host (LAN), srflx (public via STUN), relay (TURN)."
      about={
        <>
          Many browsers obfuscate host candidates with mDNS hostnames (<code>*.local</code>) unless the page has used
          <code> getUserMedia</code> permissions. That&apos;s a privacy feature, not a bug — it stops sites from
          enumerating LAN IPs. Use this tool for NAT/firewall troubleshooting, not for fingerprinting.
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[280px]">
            <Label>STUN URL</Label>
            <input value={stun} onChange={(e) => setStun(e.target.value)} className="mt-1 block h-9 w-full rounded-md border bg-background px-2 font-mono-editor text-sm" />
          </div>
          <Button onClick={gather} disabled={busy}>{busy ? "Gathering…" : "Gather candidates"}</Button>
        </div>
        {err && <div className="text-sm text-destructive">{err}</div>}
        <div className="rounded-md border bg-card">
          {candidates.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground">No candidates yet. Click <em>Gather candidates</em>.</div>
          ) : (
            <table className="w-full text-xs">
              <thead className="text-muted-foreground"><tr><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-left">Address</th><th className="px-3 py-2 text-left">Port</th><th className="px-3 py-2 text-left">Proto</th><th className="px-3 py-2 text-left">Raw</th></tr></thead>
              <tbody className="font-mono-editor">
                {candidates.map((c, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-1.5"><span className={`rounded px-2 py-0.5 text-[10px] uppercase ${COLORS[c.type ?? ""] ?? "bg-muted"}`}>{c.type}</span></td>
                    <td className="px-3 py-1.5">{c.address}</td>
                    <td className="px-3 py-1.5">{c.port}</td>
                    <td className="px-3 py-1.5">{c.protocol}</td>
                    <td className="break-all px-3 py-1.5 text-muted-foreground">{c.raw}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          <strong>host</strong> = your machine on the LAN (real local IP).
          <strong> srflx</strong> = your public IP, learned from the STUN server.
          <strong> relay</strong> = via a TURN server (requires one, not configured here).
        </p>
      </div>
    </ToolShell>
  );
}
