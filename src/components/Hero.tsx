import { ArrowRight, ArrowUpRight, Check, ChevronRight, Search, Shield, Upload } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative isolate overflow-hidden bg-background pb-16 pt-28 sm:pt-32 lg:flex lg:min-h-[calc(100vh-5rem)] lg:items-center lg:pb-20 lg:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-secondary/5 blur-3xl" />
      <div aria-hidden="true" className="absolute left-0 top-28 hidden h-36 w-1 rounded-r-full bg-secondary/70 lg:block" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3.5 py-2 text-sm font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden="true" />
            A simpler way to find a reported ID
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Lost your ID?
            <span className="mt-1 block text-primary">Start here.</span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            Search found-ID reports using any detail you remember. Found an ID? Add where you found it so its owner can search.
          </p>

          <div className="mt-7 flex max-w-lg items-start gap-3 rounded-2xl border border-border/80 bg-card/80 p-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm leading-6 text-muted-foreground">
              Search results show masked details. Full details are shared only through the existing verification request process.
            </p>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-border/80 bg-card p-3 shadow-card sm:p-5">
          <div className="px-2 pb-3 pt-2 sm:px-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Choose what you need</p>
          </div>

          <Link
            to="/search"
            className="group flex items-center gap-4 rounded-2xl bg-primary p-5 text-primary-foreground shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold">Search for a lost ID</span>
              <span className="mt-1 block text-sm leading-5 text-primary-foreground/80">Look through reported IDs with a name, number, ID type, or location.</span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>

          <Link
            to="/report-found"
            className="group mt-3 flex items-center gap-4 rounded-2xl border border-border bg-background p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold text-foreground">Report a found ID</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">Add the place it was found. A photo helps, but you can enter details manually.</span>
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-border px-2 pt-4 text-xs font-medium text-muted-foreground sm:px-3">
            <span className="text-foreground">A clear process:</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Search</span>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            <span>Verify</span>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            <span>Connect</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
