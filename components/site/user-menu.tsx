"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { LayoutDashboard, LogOut, UserRound } from "lucide-react"
import { toast } from "sonner"
import { useSessionContext } from "@/components/session-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { dashboardHome, roleLabel } from "@/lib/roles"
import { initials } from "@/lib/format"

type UserMenuProps = {
  /** Where to send the user after signing in from this page. */
  redirectTo?: string
}

export function UserMenu({ redirectTo }: UserMenuProps) {
  const router = useRouter()
  const { user, isPending, signOut } = useSessionContext()

  if (isPending) {
    return <Skeleton className="size-9 rounded-full" />
  }

  if (!user) {
    const loginHref = redirectTo
      ? `/login?redirect=${encodeURIComponent(redirectTo)}`
      : "/login"

    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="lg"
          className="hidden sm:inline-flex"
          render={<Link href={loginHref} />}
        >
          Sign in
        </Button>
        <Button size="lg" render={<Link href="/register" />}>
          Get started
        </Button>
      </div>
    )
  }

  const home = dashboardHome(user.role)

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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label="Open account menu"
      >
        <Avatar className="size-9 border border-border">
          {user.image ? (
            <AvatarImage src={user.image} alt={user.name} />
          ) : null}
          <AvatarFallback className="bg-primary/20 text-xs font-semibold text-foreground">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
            <span className="truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
            <span className="mt-1 w-fit rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-foreground uppercase">
              {roleLabel(user.role)}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push(home)}>
          <LayoutDashboard className="size-4" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(`${home}/profile`)}>
          <UserRound className="size-4" />
          My Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
