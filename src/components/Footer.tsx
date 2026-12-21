import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold text-foreground">
              ID <span className="text-primary">Mkononi</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A simple way to search found-ID reports or help an ID get back to its owner.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
          <Link className="text-muted-foreground transition-colors hover:text-foreground" to="/search">Search an ID</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" to="/report-found">Report a found ID</Link>
          <Link className="text-muted-foreground transition-colors hover:text-foreground" to="/help">Help and safety</Link>
        </nav>

        <p className="text-xs text-muted-foreground md:text-right">
          © {new Date().getFullYear()} ID Mkononi
        </p>
      </div>
    </footer>
  );
};

export default Footer;
