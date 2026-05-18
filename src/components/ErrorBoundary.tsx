import { Component, type ReactNode } from "react";
import { Button } from "./ui/button";
import { AlertTriangle } from "lucide-react";

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    if (typeof console !== "undefined") console.error("[UtilSmash] Tool crashed:", error);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid h-full place-items-center p-8 text-center">
        <div className="max-w-lg space-y-3">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
          <div className="text-lg font-semibold">This tool ran into an error</div>
          <pre className="max-h-40 overflow-auto rounded-md border bg-card p-3 text-left font-mono-editor text-xs text-muted-foreground">
            {this.state.error.message}
          </pre>
          <p className="text-sm text-muted-foreground">
            Your data is still in your browser. You can retry, navigate elsewhere, or report a bug.
          </p>
          <div className="flex justify-center gap-2">
            <Button onClick={this.reset}>Try again</Button>
            <Button variant="outline" onClick={() => (window.location.hash = "#/")}>Home</Button>
          </div>
        </div>
      </div>
    );
  }
}
