"use client"

import { useCallback, useEffect, useState } from "react"
import { apiFetch } from "@/lib/api"

type ApiState<T> = {
  key: string
  data: T | null
  error: string | null
}

/**
 * Authenticated GET helper for dashboard pages.
 *
 * `path` may change between renders (filters, pagination) — the previous
 * response stays available while the next one loads so tables do not flash.
 */
export function useApi<T>(path: string | null) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<ApiState<T>>({
    key: "",
    data: null,
    error: null,
  })

  const key = path ? `${path}#${refreshIndex}` : null

  useEffect(() => {
    if (!key || !path) return

    const controller = new AbortController()

    apiFetch<T>(path, { signal: controller.signal })
      .then((data) => {
        setState({ key, data, error: null })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return

        setState({
          key,
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Something went wrong while loading data.",
        })
      })

    return () => controller.abort()
  }, [key, path])

  const refresh = useCallback(() => setRefreshIndex((index) => index + 1), [])

  const loading = key !== null && state.key !== key
  const current = key !== null && state.key === key

  return {
    data: state.data,
    error: current ? state.error : null,
    /** First load or a refresh with no previous data to show. */
    loading,
    /** A refresh while previous data is still on screen. */
    refreshing: loading && state.key !== "" && state.data !== null,
    refresh,
  }
}
