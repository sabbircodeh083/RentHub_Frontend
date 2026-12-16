"use client"

import { useState } from "react"
import {
  BadgeCheck,
  CalendarDays,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { useSessionContext } from "@/components/session-provider"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useApi } from "@/hooks/use-api"
import { apiFetch } from "@/lib/api"
import { formatDate, initials } from "@/lib/format"
import { roleLabel } from "@/lib/roles"
import type { AppUser, UserRole } from "@/lib/types"

const ROLE_ACCESS: Record<UserRole, string> = {
  customer:
    "As a customer you can browse equipment, save favorites, book rentals and pay securely through Stripe.",
  owner:
    "As an owner you can list equipment, manage incoming rental requests and track your earnings.",
  admin:
    "As an admin you can approve or reject listings, manage user roles and monitor every rental on RentHub.",
}

export function ProfilePage() {
  const { data, loading, error, refresh } = useApi<AppUser>("/me")

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Keep your contact details and profile photo up to date so rentals go smoothly."
      />

      {loading && !data ? (
        <ProfileSkeleton />
      ) : error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : data ? (
        <ProfileForm key={data.id} user={data} onSaved={refresh} />
      ) : null}
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="space-y-5 p-6">
        <Skeleton className="size-28 rounded-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-24 w-full" />
      </Card>
      <Card className="space-y-4 p-6">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-20 w-full" />
      </Card>
    </div>
  )
}

function ProfileForm({ user, onSaved }: { user: AppUser; onSaved: () => void }) {
  const { refetch } = useSessionContext()
  const [name, setName] = useState(user.name ?? "")
  const [phone, setPhone] = useState(user.phone ?? "")
  const [address, setAddress] = useState(user.address ?? "")
  const [image, setImage] = useState(user.image ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const role = (user.role ?? "customer") as UserRole

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.")
      return
    }

    const trimmedImage = image.trim()

    if (trimmedImage && !/^https?:\/\//i.test(trimmedImage)) {
      setError("Profile image must be a valid http:// or https:// URL.")
      return
    }

    setSaving(true)

    try {
      const response = await apiFetch<{ message: string; user: AppUser }>(
        "/me",
        {
          method: "PATCH",
          body: {
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            image: trimmedImage || null,
          },
        }
      )

      toast.success(response.message || "Profile updated successfully.")
      await refetch()
      onSaved()
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Could not update your profile."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Personal information
            </h2>
            <p className="text-sm text-muted-foreground">
              Your name, phone number and delivery address are pre-filled when
              you book equipment.
            </p>
          </div>

          <ImageUploadField
            id="profile-photo"
            label="Profile photo"
            hint="Square photos look best. JPEG, PNG, WEBP or GIF up to 5 MB."
            value={image}
            onChange={setImage}
            aspect="square"
            disabled={saving}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={saving}
                placeholder="Your full name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address</Label>
              <Input
                id="profile-email"
                type="email"
                value={user.email}
                disabled
                readOnly
                className="bg-muted/50"
              />
              <p className="text-xs text-muted-foreground">
                Email is linked to your sign-in and cannot be changed here.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={saving}
              placeholder="+880 17XX-XXXXXX"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-address">Address</Label>
            <Textarea
              id="profile-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              disabled={saving}
              placeholder="House, road, area, city"
              rows={3}
              maxLength={300}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving changes…
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-6">
        <Card className="gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 border border-border">
              {image ? <AvatarImage src={image} alt={name} /> : null}
              <AvatarFallback className="bg-primary/20 text-lg font-semibold text-foreground">
                {initials(name || user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-semibold text-foreground">
                {name || user.name}
              </p>
              <Badge className="mt-1">{roleLabel(role)}</Badge>
            </div>
          </div>

          <div className="space-y-3 border-t border-border/70 pt-4 text-sm">
            <p className="flex items-center gap-2.5 text-muted-foreground">
              <Mail className="size-4 shrink-0 text-primary" />
              <span className="truncate">{user.email}</span>
            </p>
            <p className="flex items-center gap-2.5 text-muted-foreground">
              <Phone className="size-4 shrink-0 text-primary" />
              <span className="truncate">{phone || "No phone added yet"}</span>
            </p>
            <p className="flex items-start gap-2.5 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{address || "No address added yet"}</span>
            </p>
            <p className="flex items-center gap-2.5 text-muted-foreground">
              <CalendarDays className="size-4 shrink-0 text-primary" />
              <span>
                {user.createdAt
                  ? `Member since ${formatDate(user.createdAt)}`
                  : "RentHub member"}
              </span>
            </p>
          </div>
        </Card>

        <Card className="gap-3 border-primary/30 bg-primary/5 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
            <ShieldCheck className="size-4.5 text-primary" />
            {roleLabel(role)} access
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {ROLE_ACCESS[role]}
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1">
              <UserRound className="size-3.5" />
              {roleLabel(role)} role
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1">
              <BadgeCheck className="size-3.5" />
              Verified account
            </span>
          </div>
        </Card>
      </div>
    </div>
  )
}
