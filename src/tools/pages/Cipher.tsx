import { useMemo, useState } from "react";
import { ToolShell } from "@/components/ToolShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/utils";
import { Copy } from "lucide-react";

const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", "0": "-----", "1": ".----", "2": "..---", "3": "...--",
  "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
  '"': ".-..-.", "$": "...-..-", "@": ".--.-.", " ": "/",
};
const FROM_MORSE: Record<string, string> = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const NATO: Record<string, string> = {
  A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot",
  G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima",
  M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo",
  S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray",
  Y: "Yankee", Z: "Zulu",
  "0": "Zero", "1": "One", "2": "Two", "3": "Three", "4": "Four",
  "5": "Five", "6": "Six", "7": "Seven", "8": "Eight", "9": "Nine",
};

const LEET: Record<string, string> = { a: "4", b: "8", e: "3", g: "6", i: "1", l: "1", o: "0", s: "5", t: "7", z: "2" };

type Cipher = "morse-encode" | "morse-decode" | "nato" | "leet" | "atbash" | "rot13" | "caesar";

function morseEncode(s: string) { return [...s.toUpperCase()].map((c) => MORSE[c] ?? c).join(" "); }
function morseDecode(s: string) { return s.split(/\s+/).map((t) => FROM_MORSE[t] ?? "").join("").replace(/\//g, " "); }
function nato(s: string) { return [...s.toUpperCase()].map((c) => NATO[c] ?? c).join(" "); }
function leet(s: string) { return [...s.toLowerCase()].map((c) => LEET[c] ?? c).join(""); }
function atbash(s: string) {
  return [...s].map((c) => {
    const code = c.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(155 - code);
    if (code >= 97 && code <= 122) return String.fromCharCode(219 - code);
    return c;
  }).join("");
}
function caesar(s: string, shift: number) {
  return [...s].map((c) => {
    const code = c.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift + 26) % 26) + 65);
    if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift + 26) % 26) + 97);
    return c;
  }).join("");
}

export default function Cipher() {
  const [mode, setMode] = useState<Cipher>("morse-encode");
  const [text, setText] = useState("Hello, UtilSmash!");
  const [shift, setShift] = useState(3);

  const out = useMemo(() => {
    switch (mode) {
      case "morse-encode": return morseEncode(text);
      case "morse-decode": return morseDecode(text);
      case "nato": return nato(text);
      case "leet": return leet(text);
      case "atbash": return atbash(text);
      case "rot13": return caesar(text, 13);
      case "caesar": return caesar(text, shift);
    }
  }, [mode, text, shift]);

  return (
    <ToolShell
      title="Toy Ciphers"
      description="Morse, NATO phonetic, leetspeak, Atbash, ROT13, Caesar. Fun, not secure."
      actions={<Button size="sm" variant="outline" onClick={() => copyToClipboard(out)}><Copy /> Copy</Button>}
    >
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <div>
          <Label>Cipher</Label>
          <select value={mode} onChange={(e) => setMode(e.target.value as Cipher)} className="mt-1 block h-9 rounded-md border bg-background px-2 text-sm">
            <option value="morse-encode">Morse — encode</option>
            <option value="morse-decode">Morse — decode</option>
            <option value="nato">NATO phonetic</option>
            <option value="leet">Leetspeak</option>
            <option value="atbash">Atbash</option>
            <option value="rot13">ROT13</option>
            <option value="caesar">Caesar shift</option>
          </select>
        </div>
        {mode === "caesar" && (
          <div className="w-24"><Label>Shift</Label>
            <input type="number" value={shift} onChange={(e) => setShift(Number(e.target.value) || 0)} className="mt-1 block h-9 w-full rounded-md border bg-background px-2 text-sm" />
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div><Label>Input</Label><Textarea value={text} onChange={(e) => setText(e.target.value)} className="mt-1 min-h-[240px]" /></div>
        <div><Label>Output</Label><Textarea value={out} readOnly className="mt-1 min-h-[240px]" /></div>
      </div>
    </ToolShell>
  );
}
