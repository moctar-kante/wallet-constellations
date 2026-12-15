import { MessageSquare } from "lucide-react";

interface FooterProps {
  onOpenSuggestions?: () => void;
}

export function Footer({ onOpenSuggestions }: FooterProps = {}) {
  const year = new Date().getFullYear();
  const href = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`;
  return (
    <footer className="border-t border-border py-4 px-6 text-center">
      {onOpenSuggestions && (
        <button
          type="button"
          data-ocid="footer.suggestion_wall_button"
          onClick={onOpenSuggestions}
          className="mb-3 inline-flex min-h-10 items-center gap-1.5 rounded border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-neon-blue/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MessageSquare className="h-3.5 w-3.5 text-neon-blue" />
          Suggestion wall
        </button>
      )}
      <p className="text-xs text-muted-foreground">
        © {year}. Built with ♥ using{" "}
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-neon-blue hover:text-neon-blue/70 transition-colors"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );
}
