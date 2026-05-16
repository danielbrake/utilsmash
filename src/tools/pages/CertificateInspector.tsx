import { useMemo, useState } from "react";
import { X509Certificate } from "@peculiar/x509";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileDropZone } from "@/components/FileDropZone";

function rows(pem: string) {
  const cert = new X509Certificate(pem);
  const days = Math.round((cert.notAfter.getTime() - Date.now()) / 86400000);
  return [
    ["Subject", cert.subject],
    ["Issuer", cert.issuer],
    ["Serial", cert.serialNumber],
    ["Valid from", cert.notBefore.toISOString()],
    ["Valid until", cert.notAfter.toISOString()],
    ["Days remaining", String(days)],
    ["Signature algorithm", cert.signatureAlgorithm.name],
  ];
}

export default function CertificateInspector() {
  const [pem, setPem] = useState("");
  const result = useMemo(() => {
    try {
      return { rows: rows(pem), error: null as string | null };
    } catch (e) {
      return { rows: [], error: pem.trim() ? (e instanceof Error ? e.message : "Invalid certificate") : "Paste a PEM certificate." };
    }
  }, [pem]);

  return (
    <ToolShell
      title="Certificate Inspector"
      description="Inspect X.509 PEM certificates locally."
      about={
        <>
          This is structural inspection only — it doesn&apos;t validate the chain or check revocation. Use this for
          "what does this cert claim about itself?" Use <code>openssl verify</code> or your platform&apos;s TLS stack for
          actual trust decisions.
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <FileDropZone accept=".pem,.crt,.cer,application/x-x509-ca-cert" onFiles={async (files) => { const f = files[0]; if (f) setPem(await f.text()); }}>
            <div><strong className="text-foreground">Drop a .pem / .crt</strong> here, or paste below.</div>
          </FileDropZone>
          <Label>PEM certificate</Label>
          <Textarea value={pem} onChange={(e) => setPem(e.target.value)} className="mt-1 min-h-[360px] font-mono-editor" />
        </div>
        <div>
          <Label>Details</Label>
          <div className="mt-1 rounded-md border bg-card p-3 text-sm">
            {result.error ? <div className="text-muted-foreground">{result.error}</div> : (
              <table className="w-full">
                <tbody>{result.rows.map(([k, v]) => <tr key={k} className="border-b last:border-0"><td className="py-2 pr-3 text-muted-foreground">{k}</td><td className="break-all py-2 font-mono-editor">{v}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
