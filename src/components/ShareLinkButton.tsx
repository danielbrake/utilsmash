import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link2, Check } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";

export function ShareLinkButton() {
  const [done, setDone] = useState(false);
  const onClick = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    }
  };
  return (
    <Button size="sm" variant="outline" onClick={onClick} title="Copy a shareable link with the current state">
      {done ? <Check /> : <Link2 />} {done ? "Copied" : "Copy link"}
    </Button>
  );
}
