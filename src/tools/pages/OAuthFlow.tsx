import { useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Flow = "auth_code" | "auth_code_pkce" | "client_credentials" | "device_code";

interface Step { actor: "user" | "client" | "auth" | "resource"; text: string; secret?: boolean }

const FLOWS: Record<Flow, { title: string; when: string; steps: Step[] }> = {
  auth_code: {
    title: "Authorization Code",
    when: "Server-side web apps with a confidential client_secret. Standard for traditional web apps.",
    steps: [
      { actor: "client", text: "Redirect user to /authorize with response_type=code, client_id, redirect_uri, scope, state" },
      { actor: "user", text: "Logs in and consents on the auth server" },
      { actor: "auth", text: "Redirects back to redirect_uri?code=…&state=…" },
      { actor: "client", text: "POST /token with code, client_id, client_secret, redirect_uri", secret: true },
      { actor: "auth", text: "Returns access_token (+ optional refresh_token, id_token)" },
      { actor: "client", text: "Calls resource server with Authorization: Bearer <access_token>" },
    ],
  },
  auth_code_pkce: {
    title: "Authorization Code + PKCE",
    when: "SPAs, mobile / native apps — no client_secret stored on device.",
    steps: [
      { actor: "client", text: "Generate code_verifier (random) + code_challenge = SHA256(verifier) (base64url)" },
      { actor: "client", text: "Redirect to /authorize with response_type=code, code_challenge, code_challenge_method=S256, state" },
      { actor: "user", text: "Logs in and consents" },
      { actor: "auth", text: "Redirects back to redirect_uri?code=…" },
      { actor: "client", text: "POST /token with code + code_verifier (proves possession; no secret)" },
      { actor: "auth", text: "Returns access_token (and refresh_token if scope offline_access)" },
    ],
  },
  client_credentials: {
    title: "Client Credentials",
    when: "Machine-to-machine, no user — service identity only.",
    steps: [
      { actor: "client", text: "POST /token with grant_type=client_credentials, client_id, client_secret, scope", secret: true },
      { actor: "auth", text: "Returns access_token" },
      { actor: "client", text: "Calls resource server with Authorization: Bearer <access_token>" },
    ],
  },
  device_code: {
    title: "Device Code",
    when: "Devices without a browser or keyboard (TVs, CLIs).",
    steps: [
      { actor: "client", text: "POST /device_authorization → receive device_code, user_code, verification_uri" },
      { actor: "client", text: "Show user_code + verification_uri to the user" },
      { actor: "user", text: "Visits verification_uri on phone/laptop and enters user_code" },
      { actor: "client", text: "Polls POST /token with grant_type=urn:ietf:params:oauth:grant-type:device_code + device_code" },
      { actor: "auth", text: "Returns access_token once user has approved" },
    ],
  },
};

const ACTORS: Record<Step["actor"], { label: string; cls: string }> = {
  user: { label: "User", cls: "bg-sky-500/15 text-sky-300" },
  client: { label: "Client app", cls: "bg-violet-500/15 text-violet-300" },
  auth: { label: "Auth server", cls: "bg-amber-500/15 text-amber-300" },
  resource: { label: "Resource server", cls: "bg-emerald-500/15 text-emerald-300" },
};

export default function OAuthFlow() {
  const [flow, setFlow] = useState<Flow>("auth_code_pkce");
  const f = FLOWS[flow];

  return (
    <ToolShell
      title="OAuth 2.0 Flow Visualizer"
      description="Walk through the standard OAuth 2.0 grant types and where each one fits."
      about={
        <>
          The Implicit grant (response_type=token) is intentionally omitted — modern OAuth 2.1 deprecates it in favor
          of Authorization Code + PKCE for SPAs. Resource Owner Password Credentials is also deprecated. Use
          authorization code (with PKCE for public clients) unless you have machine-to-machine traffic, in which case
          use client credentials.
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {(Object.entries(FLOWS) as [Flow, typeof FLOWS[Flow]][]).map(([k, v]) => (
          <Button key={k} size="sm" variant={flow === k ? "default" : "outline"} onClick={() => setFlow(k)}>
            {v.title}
          </Button>
        ))}
      </div>

      <div className="rounded-md border bg-card p-4">
        <div className="text-sm font-semibold">{f.title}</div>
        <div className="mt-1 text-xs text-muted-foreground">{f.when}</div>
      </div>

      <Label className="mt-4 block">Flow</Label>
      <ol className="mt-2 space-y-2">
        {f.steps.map((s, i) => {
          const a = ACTORS[s.actor];
          return (
            <li key={i} className="flex items-start gap-3 rounded-md border bg-card p-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
              <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${a.cls}`}>{a.label}</span>
              <span className="flex-1 text-sm">{s.text}</span>
              {s.secret && <span className="rounded bg-red-500/10 px-2 py-0.5 text-[10px] text-red-300">secret on wire</span>}
            </li>
          );
        })}
      </ol>
    </ToolShell>
  );
}
