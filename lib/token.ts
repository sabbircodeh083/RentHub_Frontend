import { authClient } from "@/lib/auth-client"

/** Fetches a short-lived Better Auth JWT for backend API calls. */
export async function getClientJwtToken() {
  try {
    const { data, error } = await authClient.token()

    if (error) return null

    return data?.token ?? null
  } catch (error) {
    console.error("Failed to get JWT token", error)
    return null
  }
}
