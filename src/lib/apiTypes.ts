// Shared types for the API workbench, collections store, and runner.

export type AuthKind = "none" | "bearer" | "basic" | "apikey";

export type Auth =
  | { kind: "none" }
  | { kind: "bearer"; token: string }
  | { kind: "basic"; username: string; password: string }
  | { kind: "apikey"; key: string; value: string; in: "header" | "query" };

export type BodyMode = "none" | "raw" | "json" | "form-data" | "form-urlencoded" | "graphql";

export interface Param {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface Header {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export interface FormItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export type Body =
  | { mode: "none" }
  | { mode: "raw"; raw: string; contentType: string }
  | { mode: "json"; raw: string }
  | { mode: "form-data"; items: FormItem[] }
  | { mode: "form-urlencoded"; items: FormItem[] }
  | { mode: "graphql"; query: string; variables: string };

export type Assertion =
  | { id: string; kind: "status-eq"; value: number }
  | { id: string; kind: "status-in-range"; min: number; max: number }
  | { id: string; kind: "header-exists"; name: string }
  | { id: string; kind: "header-eq"; name: string; value: string }
  | { id: string; kind: "jsonpath-exists"; path: string }
  | { id: string; kind: "jsonpath-eq"; path: string; value: string }
  | { id: string; kind: "response-time-lt"; ms: number }
  | { id: string; kind: "body-contains"; substring: string };

export interface RequestSpec {
  method: string;
  url: string;
  params: Param[];
  headers: Header[];
  auth: Auth;
  body: Body;
  assertions: Assertion[];
  preScript: string;
}

export interface EnvVar {
  key: string;
  value: string;
  secret: boolean;
}

export interface Environment {
  id: string;
  name: string;
  vars: EnvVar[];
  updatedAt: number;
}

export interface SavedRequest {
  id: string;
  name: string;
  spec: RequestSpec;
}

export interface Folder {
  id: string;
  name: string;
  folders: Folder[];
  requests: SavedRequest[];
}

export interface Collection {
  id: string;
  name: string;
  root: Folder;
  updatedAt: number;
}

export const newId = (): string => crypto.randomUUID();

export const emptySpec = (): RequestSpec => ({
  method: "GET",
  url: "",
  params: [],
  headers: [],
  auth: { kind: "none" },
  body: { mode: "none" },
  assertions: [],
  preScript: "",
});

export const emptyFolder = (name = "New folder"): Folder => ({
  id: newId(),
  name,
  folders: [],
  requests: [],
});

export const emptyCollection = (name = "New collection"): Collection => ({
  id: newId(),
  name,
  root: { id: newId(), name, folders: [], requests: [] },
  updatedAt: Date.now(),
});

export const emptyEnvironment = (name = "New environment"): Environment => ({
  id: newId(),
  name,
  vars: [],
  updatedAt: Date.now(),
});

export interface AssertionResult {
  id: string;
  pass: boolean;
  label: string;
  detail?: string;
}

export interface RunResult {
  ok: boolean;
  ms: number;
  request: { method: string; url: string; headers: [string, string][]; body: string | null };
  response?: { status: number; statusText: string; headers: [string, string][]; body: string; bodyKind: "json" | "text"; size: number };
  assertions: AssertionResult[];
  error?: string;
}
