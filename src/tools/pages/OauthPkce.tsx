import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy, RefreshCw } from "lucide-react";

function randomBytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

function b64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as BufferSource));
}

export default function OauthPkce() {
  const [state, setState] = useState("");
  const [verifier, setVerifier] = useState("");
  const [challenge, setChallenge] = useState("");
  const [nonce, setNonce] = useState("");

  const [authzUrl, setAuthzUrl] = useState("https://auth.example.com/oauth/authorize");
  const [clientId, setClientId] = useState("my-client");
  const [redirectUri, setRedirectUri] = useState("https://app.example.com/callback");
  const [scope, setScope] = useState("openid profile email");

  const regenerate = async () => {
    const s = b64url(randomBytes(16));
    const v = b64url(randomBytes(32));
    const c = b64url(await sha256(new TextEncoder().encode(v)));
    const n = b64url(randomBytes(16));
    setState(s); setVerifier(v); setChallenge(c); setNonce(n);
  };

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    scope,
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  const fullUrl = authzUrl ? `${authzUrl}${authzUrl.includes("?") ? "&" : "?"}${params.toString()}` : "";

  return (
    <ToolShell
      title="OAuth State / PKCE Generator"
      description="Generate a state, code_verifier, code_challenge (S256), nonce — and a full authorization URL."
      actions={
        <>
          <Button size="sm" variant="outline" onClick={regenerate}><RefreshCw /> Generate</Button>
          <Button size="sm" variant="outline" onClick={() => copyToClipboard(fullUrl)} disabled={!state}><Copy /> Copy URL</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            ["state", state],
            ["code_verifier", verifier],
            ["code_challenge (S256)", challenge],
            ["nonce", nonce],
          ].map(([k, v]) => (
            <div key={k as string}>
              <Label>{k}</Label>
              <div className="mt-1 flex gap-2">
                <Input value={v as string} readOnly className="flex-1 font-mono-editor" />
                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(v as string)}><Copy /></Button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-md border bg-card p-4 text-sm">
          <Label>Build authorization URL</Label>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><Label>Authorize endpoint</Label><Input value={authzUrl} onChange={(e) => setAuthzUrl(e.target.value)} className="mt-1 font-mono-editor" /></div>
            <div><Label>client_id</Label><Input value={clientId} onChange={(e) => setClientId(e.target.value)} className="mt-1 font-mono-editor" /></div>
            <div><Label>redirect_uri</Label><Input value={redirectUri} onChange={(e) => setRedirectUri(e.target.value)} className="mt-1 font-mono-editor" /></div>
            <div><Label>scope</Label><Input value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1 font-mono-editor" /></div>
          </div>
          {fullUrl && (
            <div className="mt-3">
              <Label>Full URL</Label>
              <pre className="mt-1 break-all rounded border bg-background p-2 font-mono-editor text-xs">{fullUrl}</pre>
            </div>
          )}
        </div>

        <div className="rounded-md border bg-card p-4 text-xs text-muted-foreground">
          <strong className="text-foreground">How to use:</strong>
          <ol className="ml-5 mt-2 list-decimal space-y-1">
            <li>Stash <code>state</code>, <code>code_verifier</code>, and <code>nonce</code> in your client (sessionStorage).</li>
            <li>Send the user to the authorization URL above.</li>
            <li>On callback, verify <code>state</code> matches and exchange <code>code</code> + <code>code_verifier</code> at the token endpoint.</li>
          </ol>
        </div>
      </div>
    </ToolShell>
  );
}
