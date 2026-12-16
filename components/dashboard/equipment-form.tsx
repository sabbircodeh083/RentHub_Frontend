"use client"

import { useState } from "react"
import { AlertCircle, Info, Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_CONDITIONS,
  RENTAL_TYPES,
} from "@/lib/constants"
import type {
  Equipment,
  EquipmentFormValues,
  RentalType,
} from "@/lib/types"

type EquipmentFormProps = {
  variant: "create" | "owner-edit" | "admin-edit"
  equipment?: Equipment
  onSuccess: (equipment: Equipment, message: string) => void
  onCancel?: () => void
}

const DEFAULT_TERMS =
  "By booking this equipment you agree to return it in the same condition and on the agreed end date."

function initialValues(equipment?: Equipment): EquipmentFormValues {
  return {
    name: equipment?.name ?? "",
    description: equipment?.description ?? "",
    category: equipment?.category ?? "",
    location: equipment?.location ?? "",
    rentalPrice: equipment ? String(equipment.rentalPrice) : "",
    rentalType: equipment?.rentalType ?? "Daily",
    availableQuantity: equipment ? String(equipment.availableQuantity) : "1",
    condition: equipment?.condition ?? "Excellent",
    brand: equipment?.brand ?? "",
    model: equipment?.model ?? "",
    imageUrl: equipment?.imageUrl ?? "",
    terms: equipment?.terms ?? DEFAULT_TERMS,
  }
}

export function EquipmentForm({
  variant,
  equipment,
  onSuccess,
  onCancel,
}: EquipmentFormProps) {
  const [values, setValues] = useState<EquipmentFormValues>(() =>
    initialValues(equipment)
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set<K extends keyof EquipmentFormValues>(
    field: K,
    value: EquipmentFormValues[K]
  ) {
    setValues((previous) => ({ ...previous, [field]: value }))
  }

  function validate(): string | null {
    if (values.name.trim().length < 3) {
      return "Equipment name must be at least 3 characters."
    }
    if (values.description.trim().length < 10) {
      return "Description must be at least 10 characters."
    }
    if (!values.category) {
      return "Select an equipment category."
    }
    if (values.location.trim().length < 2) {
      return "Enter the equipment location."
    }

    const price = Number(values.rentalPrice)
    if (!Number.isFinite(price) || price <= 0) {
      return "Rental price must be a number greater than 0."
    }

    const quantity = Number(values.availableQuantity)
    if (!Number.isInteger(quantity) || quantity < 1) {
      return "Available quantity must be a whole number of at least 1."
    }

    if (!values.imageUrl.trim()) {
      return "Upload an equipment image or paste an image URL."
    }

    if (!/^https?:\/\//i.test(values.imageUrl.trim())) {
      return "Equipment image must be a valid http:// or https:// URL."
    }

    return null
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category,
      location: values.location.trim(),
      rentalPrice: Number(values.rentalPrice),
      rentalType: values.rentalType,
      availableQuantity: Number(values.availableQuantity),
      condition: values.condition,
      brand: values.brand.trim(),
      model: values.model.trim(),
      imageUrl: values.imageUrl.trim(),
      terms: values.terms.trim(),
    }

    setSubmitting(true)

    try {
      let response: { message?: string; equipment: Equipment }

      if (variant === "create") {
        response = await apiFetch<{ message?: string; equipment: Equipment }>(
          "/equipment",
          { method: "POST", body: payload }
        )
      } else if (variant === "owner-edit" && equipment) {
        response = await apiFetch<{ message?: string; equipment: Equipment }>(
          `/equipment/${equipment.id}`,
          { method: "PATCH", body: payload }
        )
      } else if (variant === "admin-edit" && equipment) {
        response = await apiFetch<{ message?: string; equipment: Equipment }>(
          `/admin/equipment/${equipment.id}`,
          { method: "PATCH", body: payload }
        )
      } else {
        throw new Error("Equipment form is misconfigured.")
      }

      const message =
        response.message ||
        (variant === "create"
          ? "Equipment submitted for approval."
          : "Equipment updated successfully.")

      toast.success(message)
      onSuccess(response.equipment, message)
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Could not save the equipment. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7" noValidate>
      {variant === "create" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3.5 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-muted-foreground">
            New listings are saved with{" "}
            <span className="font-medium text-foreground">Pending</span> status.
            An admin reviews each submission before it appears in the public
            catalogue.
          </p>
        </div>
      )}

      <fieldset className="space-y-4" disabled={submitting}>
        <legend className="font-heading text-base font-semibold text-foreground">
          Basic details
        </legend>

        <div className="space-y-2">
          <Label htmlFor="equipment-name">Equipment name</Label>
          <Input
            id="equipment-name"
            value={values.name}
            onChange={(event) => set("name", event.target.value)}
            placeholder="e.g. CAT 320D Hydraulic Excavator"
            maxLength={120}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="equipment-description">Description</Label>
          <Textarea
            id="equipment-description"
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
            placeholder="Describe the equipment, what it is suitable for, what is included in the rental..."
            rows={4}
            maxLength={5000}
            required
          />
          <p className="text-xs text-muted-foreground">
            {values.description.trim().length}/5000 characters · minimum 10.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={values.category || null}
              onValueChange={(value) => set("category", value ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {EQUIPMENT_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment-location">Location</Label>
            <Input
              id="equipment-location"
              value={values.location}
              onChange={(event) => set("location", event.target.value)}
              placeholder="e.g. Gulshan, Dhaka"
              maxLength={160}
              required
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-border pt-6" disabled={submitting}>
        <legend className="font-heading text-base font-semibold text-foreground">
          Pricing, availability &amp; condition
        </legend>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="equipment-price">Rental price (USD)</Label>
            <Input
              id="equipment-price"
              type="number"
              min={0.01}
              step="0.01"
              inputMode="decimal"
              value={values.rentalPrice}
              onChange={(event) => set("rentalPrice", event.target.value)}
              placeholder="e.g. 120"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Rental type</Label>
            <Select
              value={values.rentalType}
              onValueChange={(value) =>
                set("rentalType", (value ?? "Daily") as RentalType)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select rental type" />
              </SelectTrigger>
              <SelectContent>
                {RENTAL_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment-quantity">Available quantity</Label>
            <Input
              id="equipment-quantity"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={values.availableQuantity}
              onChange={(event) => set("availableQuantity", event.target.value)}
              placeholder="e.g. 2"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Condition</Label>
            <Select
              value={values.condition}
              onValueChange={(value) => set("condition", value ?? "Good")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent>
                {EQUIPMENT_CONDITIONS.map((condition) => (
                  <SelectItem key={condition} value={condition}>
                    {condition}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment-brand">
              Brand <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="equipment-brand"
              value={values.brand}
              onChange={(event) => set("brand", event.target.value)}
              placeholder="e.g. Caterpillar"
              maxLength={80}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="equipment-model">
              Model <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="equipment-model"
              value={values.model}
              onChange={(event) => set("model", event.target.value)}
              placeholder="e.g. 320D"
              maxLength={80}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-border pt-6" disabled={submitting}>
        <legend className="font-heading text-base font-semibold text-foreground">
          Equipment photo
        </legend>
        <ImageUploadField
          id="equipment-photo"
          value={values.imageUrl}
          onChange={(url) => set("imageUrl", url)}
          aspect="video"
          disabled={submitting}
          hint="This image is used on the home page, catalogue and booking pages. JPEG, PNG, WEBP or GIF up to 5 MB."
        />
      </fieldset>

      <fieldset className="space-y-4 border-t border-border pt-6" disabled={submitting}>
        <legend className="font-heading text-base font-semibold text-foreground">
          Rental terms &amp; conditions
        </legend>
        <div className="space-y-2">
          <Label htmlFor="equipment-terms">Terms shown to customers</Label>
          <Textarea
            id="equipment-terms"
            value={values.terms}
            onChange={(event) => set("terms", event.target.value)}
            placeholder={DEFAULT_TERMS}
            rows={4}
            maxLength={3000}
          />
        </div>
      </fieldset>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving equipment…
            </>
          ) : (
            <>
              <Save className="size-4" />
              {variant === "create"
                ? "Submit for approval"
                : variant === "owner-edit"
                  ? "Update equipment"
                  : "Save changes"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
