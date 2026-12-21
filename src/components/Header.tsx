import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Menu, Search, Shield, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navigateTo = (path: string) => {
    setIsMenuOpen(false);
    navigate(path);
  };

  const handleSignOut = async () => {
    await signOut();
    navigateTo("/");
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between md:h-20">
          <Link
            to="/"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label="ID Mkononi home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              ID <span className="text-primary">Mkononi</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            <Link className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" to="/search">
              Search an ID
            </Link>
            <Link className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" to="/report-found">
              Report a found ID
            </Link>
            <Link className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" to="/help">
              Help
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="outline" size="sm" onClick={() => navigateTo("/search")}>
              <Search aria-hidden="true" />
              Search
            </Button>
            <Button variant="hero" size="sm" onClick={() => navigateTo("/report-found")}>
              <Upload aria-hidden="true" />
              Report an ID
            </Button>
            {user ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigateTo("/dashboard")}>
                  <LayoutDashboard aria-hidden="true" />
                  Dashboard
                </Button>
                <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
                  <LogOut aria-hidden="true" />
                </Button>
              </>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => navigateTo("/auth")}>
                Sign in
              </Button>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isMenuOpen && (
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="grid gap-2 border-t border-border py-4 md:hidden">
            <Link className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted" to="/search" onClick={() => setIsMenuOpen(false)}>
              Search an ID
            </Link>
            <Link className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted" to="/report-found" onClick={() => setIsMenuOpen(false)}>
              Report a found ID
            </Link>
            <Link className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-muted" to="/help" onClick={() => setIsMenuOpen(false)}>
              Help
            </Link>
            <div className="grid gap-2 border-t border-border pt-3">
              {user ? (
                <>
                  <Button variant="outline" className="w-full" onClick={() => navigateTo("/dashboard")}>
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard
                  </Button>
                  <Button variant="ghost" className="w-full" onClick={handleSignOut}>
                    <LogOut aria-hidden="true" />
                    Sign out
                  </Button>
                </>
              ) : (
                <Button variant="ghost" className="w-full" onClick={() => navigateTo("/auth")}>
                  Sign in
                </Button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
