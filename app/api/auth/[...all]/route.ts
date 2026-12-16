import { toNextJsHandler } from "better-auth/next-js"
import { getAuth } from "@/lib/auth"

export const dynamic = "force-dynamic"

async function handleRequest(request: Request) {
  const { auth } = await getAuth()
  return toNextJsHandler(auth).POST(request)
}

export { handleRequest as GET, handleRequest as POST, handleRequest as PATCH, handleRequest as PUT, handleRequest as DELETE }
