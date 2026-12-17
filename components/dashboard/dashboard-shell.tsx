"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ClipboardList,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  ShieldAlert,
  UserRound,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { useSessionContext } from "@/components/session-provider"
import { Logo } from "@/components/site/logo"
import { SkipLink } from "@/components/site/skip-link"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { UserMenu } from "@/components/site/user-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { dashboardHome, roleLabel } from "@/lib/roles"
import { initials } from "@/lib/format"
import type { UserRole } from "@/lib/types"
import { cn } from "@/lib/utils"
import { DashboardFullLoader } from "@/components/dashboard/dashboard-loader"

type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  customer: [
    {
      href: "/dashboard/customer/rentals",
      label: "My Rentals",
      icon: ClipboardList,
    },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: Heart },
    { href: "/dashboard/customer/profile", label: "My Profile", icon: UserRound },
  ],
  owner: [
    {
      href: "/dashboard/owner",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/dashboard/owner/add-equipment",
      label: "Add Equipment",
      icon: PackagePlus,
    },
    { href: "/dashboard/owner/equipment", label: "My Equipment", icon: Package },
    { href: "/dashboard/owner/rentals", label: "My Rentals", icon: ClipboardList },
    { href: "/dashboard/owner/profile", label: "My Profile", icon: UserRound },
  ],
  admin: [
    {
      href: "/dashboard/admin",
      label: "Analytics",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/dashboard/admin/users", label: "All Users", icon: Users },
    { href: "/dashboard/admin/equipment", label: "All Equipment", icon: Package },
    { href: "/dashboard/admin/rentals", label: "All Rentals", icon: ClipboardList },
    { href: "/dashboard/admin/profile", label: "My Profile", icon: UserRound },
  ],
}

const WORKSPACE_LABEL: Record<UserRole, string> = {
  customer: "Customer Portal",
  owner: "Owner Workspace",
  admin: "Admin Console",
}

function roleForPath(pathname: string): UserRole | null {
  if (pathname.startsWith("/dashboard/customer")) return "customer"
  if (pathname.startsWith("/dashboard/owner")) return "owner"
  if (pathname.startsWith("/dashboard/admin")) return "admin"
  return null
}

function isNavActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

type SidebarContentProps = {
  role: UserRole
  pathname: string
  name: string
  email: string
  image?: string | null
  onSignOut: () => void
  onNavigate?: () => void
}

function SidebarContent({
  role,
  pathname,
  name,
  email,
  image,
  onSignOut,
  onNavigate,
}: SidebarContentProps) {
  const items = NAV_BY_ROLE[role]

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 px-5 py-5">
        <Logo href="/" inverted />
      </div>
      <div className="px-5 pb-4">
        <span className="inline-flex items-center rounded-full bg-sidebar-primary/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-sidebar-primary uppercase">
          {WORKSPACE_LABEL[role]}
        </span>
      </div>

      <nav
        aria-label="Dashboard"
        className="flex-1 space-y-1 overflow-y-auto px-3 pb-4"
      >
        {items.map((item) => {
          const Icon = item.icon
          const active = isNavActive(pathname, item)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Home className="size-4.5" />
          Back to website
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/70 p-3">
          <Avatar className="size-9 shrink-0 border border-sidebar-border">
            {image ? <AvatarImage src={image} alt={name} /> : null}
            <AvatarFallback className="bg-sidebar-primary/25 text-xs font-semibold text-sidebar-primary">
              {initials(name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {name}
            </p>
            <p className="truncate text-xs text-sidebar-foreground/60">{email}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Sign out"
            title="Sign out"
            onClick={onSignOut}
            className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isAuthenticated, isPending, signOut } = useSessionContext()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, isAuthenticated, pathname, router])

  async function handleSignOut() {
    try {
      await signOut()
      toast.success("Signed out successfully.")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not sign you out. Please try again.")
    }
  }

  if (isPending || !isAuthenticated || !user) {
    return <DashboardFullLoader />
  }

  const role = (user.role ?? "customer") as UserRole
  const requiredRole = roleForPath(pathname)

  // Role guard: customers, owners and admins each have their own workspace.
  if (requiredRole && role !== requiredRole) {
    return (
      <div className="flex min-h-svh flex-col bg-muted/20">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
          <Logo href="/" />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center p-4">
          <Card className="w-full max-w-md items-center gap-3 px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-6" />
            </span>
            <h1 className="font-heading text-2xl font-bold text-foreground">
              Access restricted
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This area is only available to{" "}
              <span className="font-medium text-foreground">
                {roleLabel(requiredRole)}
              </span>{" "}
              accounts. You are signed in as{" "}
              <span className="font-medium text-foreground">
                {roleLabel(role)}
              </span>
              .
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Button onClick={() => router.replace(dashboardHome(role))}>
                Go to my dashboard
              </Button>
              <Button variant="outline" render={<Link href="/" />}>
                Back to home
              </Button>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh bg-muted/20">
      <SkipLink />
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <SidebarContent
          role={role}
          pathname={pathname}
          name={user.name}
          email={user.email}
          image={user.image}
          onSignOut={() => void handleSignOut()}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="rounded-full lg:hidden"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Dashboard navigation</SheetTitle>
                </SheetHeader>
                <SidebarContent
                  role={role}
                  pathname={pathname}
                  name={user.name}
                  email={user.email}
                  image={user.image}
                  onSignOut={() => void handleSignOut()}
                  onNavigate={() => setMobileOpen(false)}
                />
              </SheetContent>
            </Sheet>

            <div className="lg:hidden">
              <Logo href="/" />
            </div>

            <p className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
              <span className="font-medium text-foreground">Dashboard</span>
              <span aria-hidden="true">/</span>
              <span>{WORKSPACE_LABEL[role]}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex"
              render={<Link href="/equipment" />}
            >
              Browse equipment
            </Button>
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
