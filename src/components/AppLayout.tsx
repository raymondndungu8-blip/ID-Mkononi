import { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Search, 
  Settings, 
  HelpCircle, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Home,
  FileText,
  MessageSquare,
  Archive,
  Mail
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarMenuSub, 
  SidebarMenuSubButton, 
  SidebarSeparator,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  children?: NavItem[];
}

const SIDEBAR_NAV: NavItem[] = [
  { 
    title: "Dashboard", 
    href: "/dashboard", 
    icon: <LayoutDashboard className="w-4 h-4" /> 
  },
  { 
    title: "My Reports", 
    href: "/dashboard/reports", 
    icon: <FileText className="w-4 h-4" /> 
  },
  { 
    title: "Verification Requests", 
    href: "/dashboard/requests", 
    icon: <MessageSquare className="w-4 h-4" /> 
  },
  { 
    title: "Notifications", 
    href: "/dashboard/notifications", 
    icon: <Bell className="w-4 h-4" />,
    badge: 0
  },
  { 
    title: "Archive", 
    href: "/dashboard/archive", 
    icon: <Archive className="w-4 h-4" /> 
  },
];

const SETTINGS_NAV: NavItem[] = [
  { 
    title: "Profile", 
    href: "/settings/profile", 
    icon: <User className="w-4 h-4" /> 
  },
  { 
    title: "Account", 
    href: "/settings/account", 
    icon: <Settings className="w-4 h-4" /> 
  },
  { 
    title: "Notifications", 
    href: "/settings/notifications", 
    icon: <Bell className="w-4 h-4" /> 
  },
  { 
    title: "Privacy & Security", 
    href: "/settings/security", 
    icon: <HelpCircle className="w-4 h-4" /> 
  },
];

const SUPPORT_NAV: NavItem[] = [
  { 
    title: "Help Center", 
    href: "/help", 
    icon: <HelpCircle className="w-4 h-4" /> 
  },
  { 
    title: "FAQs", 
    href: "/help/faqs", 
    icon: <MessageSquare className="w-4 h-4" /> 
  },
  { 
    title: "Safety Tips", 
    href: "/help/safety", 
    icon: <Shield className="w-4 h-4" /> 
  },
  { 
    title: "Contact Us", 
    href: "/help/contact", 
    icon: <Mail className="w-4 h-4" /> 
  },
];

export function AppLayout() {
  return (
    <SidebarProvider defaultOpen>
      <AppLayoutContent />
    </SidebarProvider>
  );
}

function AppLayoutContent() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { setOpenMobile } = useSidebar();

  // Close sidebar on route change on mobile
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setOpenMobile(false);
    }
  }, [location.pathname, setOpenMobile]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <TooltipProvider>
      <Sidebar>
        <SidebarContent className={cn(
          "transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64"
        )}>
          <div className="flex h-full flex-col">
            {/* Logo / Brand */}
            <div className={cn(
              "flex items-center justify-between h-16 px-4 border-b transition-all duration-300",
              sidebarCollapsed && "justify-center px-0"
            )}>
              <a href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-primary-foreground" />
                </div>
                {!sidebarCollapsed && (
                  <span className="font-display text-xl font-bold text-foreground">
                    ID <span className="text-primary">Mkononi</span>
                  </span>
                )}
              </a>
              {!sidebarCollapsed && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      aria-label="Collapse sidebar"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Collapse sidebar</TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {/* Main Navigation */}
              <SidebarGroup>
                {!sidebarCollapsed && <SidebarGroupLabel>MAIN</SidebarGroupLabel>}
                <SidebarMenu>
                  {SIDEBAR_NAV.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton 
                        asChild
                        isActive={location.pathname === item.href || location.pathname.startsWith(item.href + "/")}
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <NavLink 
                              to={item.href} 
                              className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                "text-muted-foreground hover:text-foreground hover:bg-accent",
                                "data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-medium",
                                sidebarCollapsed && "justify-center px-2"
                              )}
                            >
                              <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>
                              {!sidebarCollapsed && <span className="flex-1 truncate">{item.title}</span>}
                              {item.badge && !sidebarCollapsed && (
                                <span className="flex-shrink-0 ml-auto px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full">
                                  {item.badge}
                                </span>
                              )}
                            </NavLink>
                          </TooltipTrigger>
                          <TooltipContent side="right">{item.title}</TooltipContent>
                        </Tooltip>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>

              <SidebarSeparator />

              {/* Settings Navigation */}
              <SidebarGroup>
                {!sidebarCollapsed && <SidebarGroupLabel>SETTINGS</SidebarGroupLabel>}
                <SidebarMenu>
                  {SETTINGS_NAV.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <NavLink 
                              to={item.href} 
                              className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                "text-muted-foreground hover:text-foreground hover:bg-accent",
                                "data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-medium",
                                sidebarCollapsed && "justify-center px-2"
                              )}
                            >
                              <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>
                              {!sidebarCollapsed && <span className="flex-1 truncate">{item.title}</span>}
                            </NavLink>
                          </TooltipTrigger>
                          <TooltipContent side="right">{item.title}</TooltipContent>
                        </Tooltip>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>

              <SidebarSeparator />

              {/* Support Navigation */}
              <SidebarGroup>
                {!sidebarCollapsed && <SidebarGroupLabel>SUPPORT</SidebarGroupLabel>}
                <SidebarMenu>
                  {SUPPORT_NAV.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <NavLink 
                              to={item.href} 
                              className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                "text-muted-foreground hover:text-foreground hover:bg-accent",
                                "data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-medium",
                                sidebarCollapsed && "justify-center px-2"
                              )}
                            >
                              <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>
                              {!sidebarCollapsed && <span className="flex-1 truncate">{item.title}</span>}
                            </NavLink>
                          </TooltipTrigger>
                          <TooltipContent side="right">{item.title}</TooltipContent>
                        </Tooltip>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </div>

            {/* Footer / User */}
            <SidebarFooter>
              <SidebarSeparator />
              <div className={cn(
                "flex items-center gap-3 px-3 py-2 transition-all duration-300",
                sidebarCollapsed && "justify-center px-0"
              )}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarImage 
                        src={user?.user_metadata?.avatar_url} 
                        alt={user?.user_metadata?.full_name || "User"} 
                      />
                      <AvatarFallback>
                        {user?.user_metadata?.full_name 
                          ? getInitials(user.user_metadata.full_name) 
                          : user?.email?.[0]?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <div className="text-center">
                      <p className="font-medium">{user?.user_metadata?.full_name || "User"}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[150px]">{user?.email}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
                
                {!sidebarCollapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user?.user_metadata?.full_name || "User"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className={cn(
                          "p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors",
                          sidebarCollapsed && "mx-auto"
                        )}>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="left">Menu</TooltipContent>
                    </Tooltip>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </SidebarFooter>
          </div>
        </SidebarContent>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className={cn(
            "h-16 border-b bg-background/95 backdrop-blur-sm sticky top-0 z-40 transition-all duration-300",
            sidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
          )}>
            <div className="flex items-center justify-between h-full px-4 lg:px-6">
              {/* Mobile Menu Button */}
              <button
                className="lg:hidden p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg"
                onClick={() => setOpenMobile(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Breadcrumb */}
              <nav className="flex-1 lg:pl-4" aria-label="Breadcrumb">
                <Breadcrumb className="text-sm">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/dashboard" className="text-muted-foreground hover:text-foreground">
                        <Home className="w-4 h-4" />
                        <span className="sr-only">Dashboard</span>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{getPageTitle(location.pathname)}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </nav>

              {/* Right Side Actions */}
              <div className="flex items-center gap-2">
                {/* Notifications */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg">
                      <Bell className="w-5 h-5" />
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs font-medium rounded-full flex items-center justify-center">
                        3
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Notifications</TooltipContent>
                </Tooltip>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 p-1.5 hover:bg-accent rounded-lg">
                      <Avatar className="w-8 h-8">
                        <AvatarImage 
                          src={user?.user_metadata?.avatar_url} 
                          alt={user?.user_metadata?.full_name || "User"} 
                        />
                        <AvatarFallback>
                          {getInitials(user?.user_metadata?.full_name || user?.email || "U")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-sm font-medium">{user?.user_metadata?.full_name || "User"}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-4 py-2 border-b">
                      <p className="font-medium">{user?.user_metadata?.full_name || "User"}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <NavLink to="/settings/profile">
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </NavLink>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <NavLink to="/settings/account">
                        <Settings className="w-4 h-4 mr-2" />
                        Account Settings
                      </NavLink>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <NavLink to="/settings/notifications">
                        <Bell className="w-4 h-4 mr-2" />
                        Notifications
                      </NavLink>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Collapse Sidebar Button (Desktop) */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                      className="lg:flex hidden p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg"
                      aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                      {sidebarCollapsed ? (
                        <ChevronRight className="w-5 h-5" />
                      ) : (
                        <ChevronLeft className="w-5 h-5" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className={cn(
            "flex-1 overflow-y-auto p-4 lg:p-6 transition-all duration-300",
            sidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
          )}>
            <Outlet />
          </main>
        </div>
      </Sidebar>
    </TooltipProvider>
  );
}

function getPageTitle(pathname: string): string {
  const titles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/dashboard/reports": "My Reports",
    "/dashboard/requests": "Verification Requests",
    "/dashboard/notifications": "Notifications",
    "/dashboard/archive": "Archive",
    "/settings/profile": "Profile",
    "/settings/account": "Account Settings",
    "/settings/notifications": "Notification Settings",
    "/settings/security": "Privacy & Security",
    "/help": "Help Center",
    "/help/faqs": "FAQs",
    "/help/safety": "Safety Tips",
    "/help/contact": "Contact Us",
  };

  // Handle dynamic routes
  for (const [path, title] of Object.entries(titles)) {
    if (pathname === path || pathname.startsWith(path + "/")) {
      return title;
    }
  }

  return "Dashboard";
}
