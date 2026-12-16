"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Check,
  ExternalLink,
  Loader2,
  Package,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/equipment/pagination"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUS_BADGE,
} from "@/lib/constants"
import { formatCurrency, formatDate, titleCase } from "@/lib/format"
import type {
  Equipment,
  EquipmentStatus,
  Paginated,
} from "@/lib/types"

const PAGE_SIZE = 10

type StatusFilter = "all" | EquipmentStatus

export function AdminEquipment() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const query = buildQuery({
    page,
    limit: PAGE_SIZE,
    search,
    status: statusFilter === "all" ? undefined : statusFilter,
    category: categoryFilter === "all" ? undefined : categoryFilter,
  })
  const { data, loading, refreshing, error, refresh } = useApi<
    Paginated<Equipment>
  >(`/admin/equipment${query}`)

  const hasFilters =
    Boolean(search) || statusFilter !== "all" || categoryFilter !== "all"

  function clearFilters() {
    setSearchInput("")
    setSearch("")
    setStatusFilter("all")
    setCategoryFilter("all")
    setPage(1)
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  async function updateStatus(equipment: Equipment, status: EquipmentStatus) {
    setStatusBusyId(equipment.id)

    try {
      await apiFetch<{ message: string; equipment: Equipment }>(
        `/admin/equipment/${encodeURIComponent(equipment.id)}/status`,
        { method: "PATCH", body: { status } }
      )
      toast.success(
        status === "approved"
          ? `${equipment.name} approved and published.`
          : `${equipment.name} marked as ${status}.`
      )
      refresh()
    } catch (statusError) {
      toast.error(
        statusError instanceof Error
          ? statusError.message
          : "Could not update the equipment status."
      )
    } finally {
      setStatusBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await apiFetch<{ message: string }>(
        `/admin/equipment/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      )
      toast.success(`${deleteTarget.name} was deleted.`)
      setDeleteTarget(null)
      refresh()
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the equipment."
      )
    } finally {
      setDeleting(false)
    }
  }

  const items = data?.items ?? []
  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Equipment"
        description="Review owner submissions, approve or reject listings, edit any details and remove equipment from the platform."
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
              placeholder="Search name, location or owner..."
              aria-label="Search equipment"
              className="h-9 bg-card pl-9"
            />
          </div>
          <Button type="submit" className="h-9 px-4">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter((value ?? "all") as StatusFilter)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-40 bg-card" aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={categoryFilter}
            onValueChange={(value) => {
              setCategoryFilter(value ?? "all")
              setPage(1)
            }}
          >
            <SelectTrigger
              className="w-48 bg-card"
              aria-label="Filter by category"
            >
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {EQUIPMENT_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? "No equipment matches your filters" : "No equipment listed yet"}
          description={
            hasFilters
              ? "Try a different search term, status or category to find the listing."
              : "When owners submit equipment for approval, it will appear here."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Equipment directory
            </h2>
            <p className="text-xs text-muted-foreground">
              {data?.total ?? 0} listing{(data?.total ?? 0) === 1 ? "" : "s"} ·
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
            <Table className="min-w-[1140px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipment</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((equipment) => {
                  const busy = statusBusyId === equipment.id

                  return (
                    <TableRow key={equipment.id}>
                      <TableCell className="max-w-[260px] pl-5">
                        <div className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                            <Image
                              src={equipment.imageUrl}
                              alt={equipment.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/equipment/${equipment.id}`}
                              className="block truncate font-medium text-foreground underline-offset-4 hover:underline"
                            >
                              {equipment.name}
                            </Link>
                            <p className="truncate text-xs text-muted-foreground">
                              {[equipment.brand, equipment.model]
                                .filter(Boolean)
                                .join(" ") || equipment.location}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[190px]">
                        <p className="truncate text-sm font-medium text-foreground">
                          {equipment.ownerName || "—"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {equipment.ownerEmail}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {equipment.category}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className="font-medium text-foreground">
                          {formatCurrency(equipment.rentalPrice)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          / {equipment.rentalType.toLowerCase()}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {equipment.availableQuantity} unit
                        {equipment.availableQuantity === 1 ? "" : "s"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={EQUIPMENT_STATUS_BADGE[equipment.status]}
                        >
                          {titleCase(equipment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(equipment.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {busy && (
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                          )}
                          {equipment.status !== "approved" && (
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() =>
                                void updateStatus(equipment, "approved")
                              }
                            >
                              <Check className="size-3.5" />
                              Approve
                            </Button>
                          )}
                          {equipment.status !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() =>
                                void updateStatus(equipment, "rejected")
                              }
                            >
                              <X className="size-3.5" />
                              Reject
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busy}
                            onClick={() => setEditing(equipment)}
                          >
                            <Pencil className="size-3.5" />
                            Update
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`View ${equipment.name}`}
                            title="View details"
                            render={
                              <Link href={`/equipment/${equipment.id}`} />
                            }
                          >
                            <ExternalLink className="size-3.5" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Delete ${equipment.name}`}
                            title="Delete equipment"
                            disabled={busy}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(equipment)}
                          >
                            <Trash2 className="size-3.5" />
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

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
      >
        <DialogContent className="max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-border px-6 pt-6 pb-4">
            <DialogTitle className="font-heading text-lg font-semibold">
              Update equipment
            </DialogTitle>
            <DialogDescription>
              Admin edits are saved immediately and the listing keeps its
              current status.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            {editing && (
              <EquipmentForm
                key={editing.id}
                variant="admin-edit"
                equipment={editing}
                onSuccess={() => {
                  setEditing(null)
                  refresh()
                }}
                onCancel={() => setEditing(null)}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete this equipment?"
        description={
          <>
            <span className="font-medium text-foreground">
              {deleteTarget?.name}
            </span>{" "}
            will be permanently removed from the catalogue along with customer
            favorites. Existing bookings keep their records. This cannot be
            undone.
          </>
        }
        confirmLabel="Delete equipment"
        cancelLabel="Cancel"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
