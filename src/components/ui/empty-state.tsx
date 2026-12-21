"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: "default" | "outline" | "ghost";
  };
  icon?: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: "py-8 px-4",
  md: "py-12 px-6",
  lg: "py-16 px-8",
};

const iconSizes = {
  sm: "w-10 h-10",
  md: "w-16 h-16",
  lg: "w-20 h-20",
};

export function EmptyState({ 
  title, 
  description, 
  action, 
  icon, 
  className, 
  size = "md" 
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center rounded-2xl border bg-card", sizeStyles[size], className)}>
      <div className={cn("mx-auto mb-4 text-muted-foreground/50", iconSizes[size])}>
        {icon || (
          <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-4">{description}</p>
      )}
      {action && (
        <Button 
          variant={action.variant || "default"} 
          onClick={action.onClick}
          className="mt-2 w-full sm:w-auto"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
