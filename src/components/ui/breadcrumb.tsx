"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type BreadcrumbProps = React.HTMLAttributes<HTMLElement>;

function Breadcrumb({ className, ...props }: BreadcrumbProps) {
  return <nav className={cn("flex items-center gap-1.5", className)} {...props} />;
}

type BreadcrumbListProps = React.HTMLAttributes<HTMLOListElement>;

function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return <ol className={cn("flex items-center space-x-1.5", className)} {...props} />;
}

type BreadcrumbItemProps = React.HTMLAttributes<HTMLLIElement>;

function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return <li className={cn("", className)} {...props} />;
}

interface BreadcrumbLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  asChild?: boolean;
}

function BreadcrumbLink({ className, asChild, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? React.Fragment : "a";
  return (
    <Comp
      className={cn(
        "transition-colors hover:text-foreground/80 text-sm font-medium",
        className
      )}
      {...props}
    />
  );
}

type BreadcrumbPageProps = React.HTMLAttributes<HTMLSpanElement>;

function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return (
    <span
      className={cn("text-foreground font-medium truncate max-w-[160px]", className)}
      {...props}
    />
  );
}

type BreadcrumbSeparatorProps = React.HTMLAttributes<HTMLLIElement>;

function BreadcrumbSeparator({ className, ...props }: BreadcrumbSeparatorProps) {
  return (
    <li
      className={cn("flex items-center text-muted-foreground", className)}
      {...props}
    >
      <ChevronRight className="w-3.5 h-3.5" />
      <span className="sr-only">/</span>
    </li>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
};