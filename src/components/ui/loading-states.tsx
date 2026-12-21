"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "card";
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className, variant = "text", width, height, ...props }: SkeletonProps) {
  const baseStyles = "animate-pulse bg-muted rounded";
  
  const variantStyles = {
    text: "h-4 w-full",
    circular: "rounded-full",
    rectangular: "rounded-lg",
    card: "rounded-xl",
  };

  return (
    <div
      className={cn(baseStyles, variantStyles[variant], className)}
      style={{ width, height }}
      {...props}
    />
  );
}

export function TextSkeleton({ lines = 3, className, ...props }: { lines?: number; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-2", className)} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="text" width={i === lines - 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}

export function CardSkeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 space-y-4", className)} {...props}>
      <div className="flex items-center gap-4">
        <Skeleton variant="circular" width={48} height={48} />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="60%" />
        </div>
      </div>
      <Skeleton variant="rectangular" height={120} />
      <div className="flex items-center gap-4 pt-2">
        <Skeleton variant="text" width="20%" />
        <Skeleton variant="text" width="30%" />
        <Skeleton variant="text" width="25%" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4, className, ...props }: { rows?: number; columns?: number; className?: string } & React.HTMLAttributes<HTMLTableElement>) {
  return (
    <div className={cn("rounded-lg border bg-card overflow-hidden", className)} {...props}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="p-4 text-left">
                  <Skeleton variant="text" width="80%" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, row) => (
              <tr key={row} className="border-b last:border-0">
                {Array.from({ length: columns }).map((_, col) => (
                  <td key={col} className="p-4">
                    <Skeleton variant="text" width="80%" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DashboardStatsSkeleton({ className, ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", className)} {...props}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-5 space-y-2">
          <Skeleton variant="text" width="50%" className="text-xs font-medium uppercase tracking-wider text-muted-foreground" />
          <Skeleton variant="text" width="60%" className="text-3xl font-mono font-bold" />
        </div>
      ))}
    </div>
  );
}

export function ReportCardSkeleton({ className, ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl border bg-card overflow-hidden", className)} {...props}>
      <div className="aspect-video bg-muted" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="25%" className="text-xs" />
        </div>
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="100%" />
        <div className="flex items-center gap-2">
          <Skeleton variant="circular" width={16} height={16} />
          <Skeleton variant="text" width="40%" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton variant="circular" width={16} height={16} />
          <Skeleton variant="text" width="40%" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton variant="rectangular" width={80} height={32} />
          <Skeleton variant="rectangular" width={80} height={32} />
        </div>
      </div>
    </div>
  );
}

export function VerificationRequestSkeleton({ className, ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl border bg-card overflow-hidden", className)} {...props}>
      <div className="p-4 border-b">
        <div className="flex items-start justify-between">
          <div>
            <Skeleton variant="text" width="30%" className="text-lg font-semibold" />
            <Skeleton variant="text" width="40%" className="text-sm text-muted-foreground mt-1" />
          </div>
          <Skeleton variant="rectangular" width={80} height={24} />
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <Skeleton variant="text" width="25%" className="text-sm font-medium text-muted-foreground" />
          <Skeleton variant="text" width="80%" className="text-sm" />
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
          <Skeleton variant="text" width="35%" className="text-sm font-medium flex items-center gap-2" />
          <Skeleton variant="text" width="90%" className="text-sm mt-2" />
        </div>
        <div className="flex gap-3 pt-2">
          <Skeleton variant="rectangular" width={100} height={40} className="flex-1" />
          <Skeleton variant="rectangular" width={100} height={40} className="flex-1" />
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton({ className, ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("space-y-6", className)} {...props}>
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton variant="text" width="30%" className="text-3xl font-bold" />
          <Skeleton variant="text" width="50%" className="text-muted-foreground" />
        </div>
        <Skeleton variant="rectangular" width={160} height={40} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}