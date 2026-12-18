import { apiFetch } from "@/lib/api"

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

type UploadResponse = {
  url: string
  directUrl: string
  thumbUrl: string
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Could not read the selected file."))
    reader.readAsDataURL(file)
  })
}

/**
 * Uploads an image through the backend upload endpoint and returns its public
 * URL. The image is stored on imgbb when configured, with a database fallback.
 */
export async function uploadImageFile(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPEG, PNG, WEBP or GIF image.")
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 3 MB or smaller.")
  }

  const dataUrl = await readFileAsDataUrl(file)
  const result = await apiFetch<UploadResponse>("/upload/image", {
    method: "POST",
    body: { image: dataUrl },
    auth: false,
  })

  return result.url
}
