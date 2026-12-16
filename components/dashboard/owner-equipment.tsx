"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Eye,
  Package,
  PackagePlus,
  Pencil,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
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
import { apiFetch } from "@/lib/api"
import { EQUIPMENT_STATUS_BADGE } from "@/lib/constants"
import { formatCurrency, formatDate, titleCase } from "@/lib/format"
import type { Equipment, EquipmentStatus } from "@/lib/types"

type StatusFilter = "all" | EquipmentStatus

export function OwnerEquipment() {
  const { data, loading, refreshing, error, refresh } = useApi<Equipment[]>(
    "/owner/equipment"
  )
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const items = useMemo(() => data ?? [], [data])

  const counts = useMemo(
    () => ({
      all: items.length,
      approved: items.filter((item) => item.status === "approved").length,
      pending: items.filter((item) => item.status === "pending").length,
      rejected: items.filter((item) => item.status === "rejected").length,
    }),
    [items]
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (!query) return true

      return [item.name, item.category, item.location, item.brand, item.model]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    })
  }, [items, search, statusFilter])

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      await apiFetch<{ message: string }>(
        `/equipment/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      )
      toast.success(`${deleteTarget.name} was deleted.`)
      setDeleteTarget(null)
      refresh()
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete the equipment. Please try again."
      )
    } finally {
      setDeleting(false)
    }
  }

  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Equipment"
        description="Review, update or remove the equipment you have listed. Editing an approved listing sends it back for admin re-approval."
        actions={
          <Button render={<Link href="/dashboard/owner/add-equipment" />}>
            <PackagePlus className="size-4" />
            Add Equipment
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your equipment..."
            aria-label="Search your equipment"
            className="h-9 bg-card pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter((value ?? "all") as StatusFilter)
            }
          >
            <SelectTrigger className="w-44 bg-card" aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses ({counts.all})</SelectItem>
              <SelectItem value="approved">
                Approved ({counts.approved})
              </SelectItem>
              <SelectItem value="pending">Pending ({counts.pending})</SelectItem>
              <SelectItem value="rejected">
                Rejected ({counts.rejected})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="You have not listed any equipment yet"
          description="Add your first item to start receiving rental requests. New listings stay pending until an admin approves them."
          action={
            <Button render={<Link href="/dashboard/owner/add-equipment" />}>
              <PackagePlus className="size-4" />
              Add Equipment
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No equipment matches your filters"
          description="Try a different search term or clear the status filter to see all of your listings."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("")
                setStatusFilter("all")
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Listed equipment
            </h2>
            <p className="text-xs text-muted-foreground">
              Showing {filtered.length} of {items.length} listing
              {items.length === 1 ? "" : "s"}
            </p>
          </div>

          <div
            className={
              refreshing
                ? "overflow-x-auto opacity-60 transition-opacity"
                : "overflow-x-auto"
            }
          >
            <Table className="min-w-[940px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipment</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last updated</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((equipment) => (
                  <TableRow key={equipment.id}>
                    <TableCell className="max-w-[280px] pl-5">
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
                          <p className="truncate font-medium text-foreground">
                            {equipment.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {[equipment.brand, equipment.model]
                              .filter(Boolean)
                              .join(" ") || equipment.condition}
                          </p>
                        </div>
                      </div>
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
                      {equipment.availableQuantity > 0 ? (
                        `${equipment.availableQuantity} unit${equipment.availableQuantity === 1 ? "" : "s"}`
                      ) : (
                        <span className="text-destructive">Out of stock</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={EQUIPMENT_STATUS_BADGE[equipment.status]}>
                        {titleCase(equipment.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(equipment.updatedAt)}
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          render={
                            <Link href={`/equipment/${equipment.id}`} />
                          }
                        >
                          <Eye className="size-3.5" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditing(equipment)}
                        >
                          <Pencil className="size-3.5" />
                          Update
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Delete ${equipment.name}`}
                          title="Delete equipment"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(equipment)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
              Changes are saved with Pending status so an admin can review the
              updated listing before it goes live again.
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 py-5">
            {editing && (
              <EquipmentForm
                key={editing.id}
                variant="owner-edit"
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
            will be permanently removed from RentHub, along with any customer
            favorites. Existing bookings keep their records. This cannot be
            undone.
          </>
        }
        confirmLabel="Delete equipment"
        cancelLabel="Keep it"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
