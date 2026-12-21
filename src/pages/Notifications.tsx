"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Bell, 
  Filter, 
  X, 
  Check, 
  Clock, 
  CheckCircle, 
  XCircle, 
  MessageSquare, 
  FileText,
  AlertCircle,
  MoreHorizontal
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import { EmptyStates } from "@/components/ui/empty-states";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "verification_request" | "verification_approved" | "verification_rejected" | "status_update" | "system";
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  related_id?: string;
  action_url?: string;
  action_label?: string;
}

// TODO: Replace this mock data with real notifications once a `notifications`
// table (or integration with verification_requests / status changes) is available.
// The database migration agent is responsible for creating the real notifications source.
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "verification_request",
    title: "New Verification Request",
    message: "John Doe requested verification for a National ID found in Nairobi CBD",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    related_id: "req-1",
    action_url: "/dashboard/requests",
    action_label: "Review Request",
  },
  {
    id: "2",
    type: "verification_approved",
    title: "Verification Approved",
    message: "Your verification request for the Driver's License found in Westlands has been approved",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    related_id: "req-2",
    action_url: "/dashboard/requests",
    action_label: "View Details",
  },
  {
    id: "3",
    type: "verification_rejected",
    title: "Verification Rejected",
    message: "Your verification request for the Passport found in Mombasa was rejected: Face match confidence too low",
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    related_id: "req-3",
  },
  {
    id: "4",
    type: "status_update",
    title: "ID Status Updated",
    message: "The National ID you reported found in Kilimani has been claimed by the owner",
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    related_id: "report-1",
    action_url: "/dashboard/reports",
    action_label: "View Report",
  },
  {
    id: "5",
    type: "system",
    title: "Welcome to ID Mkononi!",
    message: "Welcome to the community. Start by reporting a found ID or searching for your lost ID.",
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
];

const TYPE_CONFIG = {
  verification_request: { icon: MessageSquare, color: "bg-blue-100 text-blue-700", label: "Verification Request" },
  verification_approved: { icon: CheckCircle, color: "bg-green-100 text-green-700", label: "Approved" },
  verification_rejected: { icon: XCircle, color: "bg-red-100 text-red-700", label: "Rejected" },
  status_update: { icon: FileText, color: "bg-purple-100 text-purple-700", label: "Status Update" },
  system: { icon: AlertCircle, color: "bg-gray-100 text-gray-700", label: "System" },
};

function renderNotification(notification: Notification, handlers: {
  markAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  handleAction: (notification: Notification) => void;
}) {
  const config = TYPE_CONFIG[notification.type];
  return (
    <div key={notification.id} className={cn(
      "rounded-xl border bg-card transition-all hover:shadow-md",
      !notification.read && "border-primary/20 bg-primary/5"
    )}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center">
            {getNotificationIcon(notification.type)}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={cn(
                    "font-medium text-foreground",
                    !notification.read && "font-semibold"
                  )}>
                    {notification.title}
                  </h4>
                  {notification.type !== "system" && (
                    <Badge variant="secondary" className="text-xs">
                      {config.label}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1 truncate">
                  {notification.message}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                </span>
                {!notification.read && (
                  <Badge variant="default" className="text-xs">New</Badge>
                )}
              </div>
            </div>
            
            {notification.action_url && (
              <div className="mt-3 pt-3 border-t flex items-center justify-end gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handlers.handleAction(notification)}
                >
                  {notification.action_label || "View"}
                </Button>
              </div>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex-shrink-0 p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!notification.read && (
                  <DropdownMenuItem onClick={() => handlers.markAsRead(notification.id)}>
                    <Check className="w-4 h-4 mr-2" />
                    Mark as read
                  </DropdownMenuItem>
                )}
                {notification.read && (
                  <DropdownMenuItem onClick={() => handlers.markAsRead(notification.id)}>
                    <X className="w-4 h-4 mr-2" />
                    Mark as unread
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handlers.deleteNotification(notification.id)} className="text-destructive">
                  <X className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

function getNotificationIcon(type: Notification["type"]) {
  const config = TYPE_CONFIG[type];
  return <config.icon className={`w-5 h-5 ${config.color}`} />;
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "read") return n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = async () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  };

  const deleteNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAction = (notification: Notification) => {
    if (notification.action_url) {
      navigate(notification.action_url);
    }
    markAsRead(notification.id);
  };

  const handlers = { markAsRead, deleteNotification, handleAction };
  const filterTabs: { value: typeof filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: notifications.length },
    { value: "unread", label: "Unread", count: unreadCount },
    { value: "read", label: "Read", count: notifications.filter((n) => n.read).length },
  ];

  return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Bell className="w-8 h-8 text-primary" />
              Notifications
            </h1>
            <p className="text-muted-foreground mt-1">Stay updated on your ID reports and verification requests</p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                <Check className="w-4 h-4 mr-2" />
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {filterTabs.map((tab) => (
            <Button
              key={tab.value}
              variant={filter === tab.value ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(tab.value)}
              className="gap-2"
            >
              {tab.label}
              <Badge variant="secondary" className="ml-1">{tab.count}</Badge>
            </Button>
          ))}
        </div>

        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="space-y-3">
            {filteredNotifications.length === 0 ? (
              <EmptyStates.noNotifications />
            ) : (
              filteredNotifications.map((notification) => renderNotification(notification, handlers))
            )}
          </div>
        </ScrollArea>

        {filteredNotifications.length === 0 && notifications.length > 0 && (
          <div className="text-center py-12">
            <Filter className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No {filter} notifications</h3>
            <p className="text-muted-foreground">Try changing your filter</p>
          </div>
        )}
      </div>
  );
};

export default Notifications;
