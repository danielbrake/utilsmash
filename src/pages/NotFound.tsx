import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div>
        <div className="text-6xl font-bold tracking-tight">404</div>
        <p className="mt-2 text-muted-foreground">Tool not found.</p>
        <Button asChild className="mt-4">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    </div>
  );
}
