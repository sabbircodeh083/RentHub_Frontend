"use client"

import { useState } from "react"
import { Loader2, Search, ShieldAlert, Trash2, UsersRound } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/equipment/pagination"
import { useSessionContext } from "@/components/session-provider"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApi } from "@/hooks/use-api"
import { apiFetch, buildQuery } from "@/lib/api"
import { formatDate, initials } from "@/lib/format"
import { roleLabel } from "@/lib/roles"
import type { AppUser, Paginated, UserRole } from "@/lib/types"

const PAGE_SIZE = 10

const ROLES: UserRole[] = ["customer", "owner", "admin"]

type RoleFilter = "all" | UserRole

const ROLE_BADGE: Record<
  UserRole,
  "default" | "secondary" | "outline"
> = {
  customer: "outline",
  owner: "secondary",
  admin: "default",
}

export function AdminUsers() {
  const { user: currentUser } = useSessionContext()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [roleBusyId, setRoleBusyId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null)
  const [deleting, setDeleting] = useState(false)

  const query = buildQuery({
    page,
    limit: PAGE_SIZE,
    search,
    role: roleFilter === "all" ? undefined : roleFilter,
  })
  const { data, loading, refreshing, error, refresh } = useApi<
    Paginated<AppUser>
  >(`/admin/users${query}`)

  async function handleRoleChange(target: AppUser, nextRole: UserRole) {
    if (nextRole === target.role) return
    setRoleBusyId(target.id)

    try {
      await apiFetch<{ message: string; user: AppUser }>(
        `/admin/users/${encodeURIComponent(target.id)}/role`,
        { method: "PATCH", body: { role: nextRole } }
      )
      toast.success(`${target.name} is now ${nextRole}.`)
      refresh()
    } catch (roleError) {
      toast.error(
        roleError instanceof Error
          ? roleError.message
          : "Could not change the user's role."
      )
    } finally {
      setRoleBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await apiFetch<{ message: string }>(
        `/admin/users/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      )
      toast.success(`${deleteTarget.name} was deleted.`)
      setDeleteTarget(null)
      refresh()
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the user."
      )
    } finally {
      setDeleting(false)
    }
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const users = data?.items ?? []
  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Users"
        description="Search every RentHub account, change roles between customer, owner and admin, or remove accounts from the platform."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="flex w-full max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search users"
              className="h-9 bg-card pl-9"
            />
          </div>
          <Button type="submit" className="h-9 px-4">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter((value ?? "all") as RoleFilter)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-44 bg-card" aria-label="Filter by role">
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {roleLabel(role)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          You cannot change your own role or delete your own account, and
          RentHub always keeps at least one admin. New owners should change
          roles here after signing up.
        </p>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : users.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No users found"
          description={
            search || roleFilter !== "all"
              ? "Try a different search term or role filter to find the account you are looking for."
              : "User accounts will appear here as people sign up."
          }
          action={
            search || roleFilter !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("")
                  setSearch("")
                  setRoleFilter("all")
                  setPage(1)
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              User directory
            </h2>
            <p className="text-xs text-muted-foreground">
              {data?.total ?? 0} user{(data?.total ?? 0) === 1 ? "" : "s"} ·
              page {data?.page ?? page} of {data?.totalPages ?? 1}
            </p>
          </div>

          <div
            className={
              refreshing
                ? "overflow-x-auto opacity-60 transition-opacity"
                : "overflow-x-auto"
            }
          >
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">User</TableHead>
                  <TableHead>Current role</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Change role</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((row) => {
                  const isSelf = row.id === currentUser?.id
                  const busy = roleBusyId === row.id
                  const role = (row.role ?? "customer") as UserRole

                  return (
                    <TableRow key={row.id}>
                      <TableCell className="max-w-[280px] pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10 shrink-0 border border-border">
                            {row.image ? (
                              <AvatarImage src={row.image} alt={row.name} />
                            ) : null}
                            <AvatarFallback className="bg-primary/20 text-xs font-semibold text-foreground">
                              {initials(row.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate font-medium text-foreground">
                              {row.name}
                              {isSelf && (
                                <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {row.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ROLE_BADGE[role]}>
                          {roleLabel(role)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {row.phone || "—"}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(row.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Select
                            value={role}
                            disabled={isSelf || busy}
                            onValueChange={(value) => {
                              if (value && !isSelf) {
                                void handleRoleChange(row, value as UserRole)
                              }
                            }}
                          >
                            <SelectTrigger
                              className="w-32 bg-card"
                              aria-label={`Change role for ${row.name}`}
                              title={
                                isSelf
                                  ? "You cannot change your own role"
                                  : undefined
                              }
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ROLES.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {roleLabel(option)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {busy && (
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex items-center justify-end">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "You cannot delete your own account"
                                : `Delete ${row.name}`
                            }
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(row)}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="border-t border-border px-5 py-4">
            <Pagination
              page={page}
              totalPages={data?.totalPages ?? 1}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete this user?"
        description={
          <>
            <span className="font-medium text-foreground">
              {deleteTarget?.name}
            </span>{" "}
            ({deleteTarget?.email}) will be permanently removed along with their
            sign-in accounts, sessions and favorites. Their equipment listings
            and booking history remain for records. This cannot be undone.
          </>
        }
        confirmLabel="Delete user"
        cancelLabel="Keep user"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
