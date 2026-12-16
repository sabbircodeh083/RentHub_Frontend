"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ImageIcon, Link2, Loader2, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { uploadImageFile } from "@/lib/upload"
import { cn } from "@/lib/utils"

type ImageUploadFieldProps = {
  id?: string
  label?: string
  hint?: string
  value: string
  onChange: (url: string) => void
  aspect?: "square" | "video"
  disabled?: boolean
  className?: string
}

/**
 * Image picker that uploads through the backend imgbb proxy and also accepts
 * a direct image URL. Used for profile photos and equipment images.
 */
export function ImageUploadField({
  id = "image-upload",
  label,
  hint,
  value,
  onChange,
  aspect = "video",
  disabled = false,
  className,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setUploading(true)
    setUploadError(null)

    try {
      const url = await uploadImageFile(file)
      onChange(url)
      toast.success("Image uploaded successfully.")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Image upload failed."
      setUploadError(message)
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      {label && <Label htmlFor={`${id}-url`}>{label}</Label>}

      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-dashed border-border bg-muted/40",
          aspect === "square" ? "size-28 rounded-full" : "aspect-video w-full"
        )}
      >
        {value ? (
          <Image
            src={value}
            alt="Selected image preview"
            fill
            unoptimized
            sizes={aspect === "square" ? "112px" : "100%"}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
            <ImageIcon className="size-7" />
            {aspect === "video" && (
              <span className="text-xs">No image selected yet</span>
            )}
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/75 text-xs font-medium text-foreground backdrop-blur-sm">
            <Loader2 className="size-5 animate-spin text-primary" />
            Uploading…
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={handleFileChange}
          disabled={disabled || uploading}
          tabIndex={-1}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Upload className="size-3.5" />
          )}
          {value ? "Replace image" : "Upload image"}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || uploading}
            onClick={() => {
              onChange("")
              setUploadError(null)
            }}
            className="text-muted-foreground"
          >
            <Trash2 className="size-3.5" />
            Remove
          </Button>
        )}
      </div>

      <div className="relative">
        <Link2 className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={`${id}-url`}
          type="url"
          value={value}
          disabled={disabled || uploading}
          onChange={(event) => onChange(event.target.value)}
          placeholder="…or paste an image URL (https://...)"
          className="h-9 pl-8 text-sm"
        />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {hint ?? "JPEG, PNG, WEBP or GIF up to 5 MB. Uploads are stored on imgbb."}
      </p>
      {uploadError && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {uploadError}
        </p>
      )}
    </div>
  )
}
