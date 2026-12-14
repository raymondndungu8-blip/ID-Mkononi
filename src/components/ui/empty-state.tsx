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

// Predefined empty states for common scenarios
export const EmptyStates = {
  noReports: () => (
    <EmptyState
      title="No reports yet"
      description="You haven't reported any found IDs yet. Be the first to help someone reunite with their lost ID."
      action={{ label: "Report a Found ID", onClick: () => window.location.href = "/report-found" }}
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      }
    />
  ),

  noRequests: () => (
    <EmptyState
      title="No verification requests"
      description="You don't have any pending verification requests to review at the moment."
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      }
    />
  ),

  noResults: () => (
    <EmptyState
      title="No matching IDs found"
      description="No IDs match your search criteria. Try different search terms or check back later."
      action={{ label: "Clear Search", variant: "ghost", onClick: () => window.location.reload() }}
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      }
    />
  ),

  noNotifications: () => (
    <EmptyState
      title="No notifications"
      description="You're all caught up! No new notifications at the moment."
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 21l1.405-1.405A2.032 2.032 0 016 14.158V11a4.002 4.002 0 014-4.659V5a2 2 0 114 0v.341c0 .538.214 1.055.595 1.436L20 21l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 004-5.659V5a2 2 0 114 0v.341c0 .538.214 1.055.595 1.436L20 21l1.405-1.405A2.032 2.032 0 0122 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 114 0v.341c0 .538.214 1.055.595 1.436L20 21l1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 114 0v.341z" />
        </svg>
      }
    />
  ),

  noArchive: () => (
    <EmptyState
      title="Archive is empty"
      description="Completed or rejected requests will appear here."
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
      }
    />
  ),

  noProfile: () => (
    <EmptyState
      title="Complete your profile"
      description="Add your personal information to help others verify their identity when claiming a found ID."
      action={{ label: "Complete Profile", onClick: () => window.location.href = "/settings/profile" }}
      icon={
        <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h18a7 7 0 00-7-7z" />
        </svg>
      }
    />
  ),
};