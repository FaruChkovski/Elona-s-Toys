"use client"

import { useEffect, useRef, useState } from "react"
import type { RealtimeEvent } from "@/lib/realtime/publish"

type Status = "connecting" | "open" | "closed"

interface Options {
  /** Returns a fresh Firebase ID token for the ws handshake. */
  getToken: () => Promise<string | null>
  /** Called for every event received from the realtime server. */
  onEvent: (event: RealtimeEvent) => void
  enabled?: boolean
}

/**
 * Maintains a websocket connection to the standalone realtime server, reconnects
 * with exponential backoff, and surfaces typed events. The Firebase ID token is
 * fetched fresh on each (re)connect so the handshake always carries a valid
 * admin claim.
 */
export function useLiveEvents({ getToken, onEvent, enabled = true }: Options) {
  const [status, setStatus] = useState<Status>("closed")
  const onEventRef = useRef(onEvent)
  const getTokenRef = useRef(getToken)
  const connectRef = useRef<() => void>(() => {})

  useEffect(() => {
    onEventRef.current = onEvent
    getTokenRef.current = getToken
  }, [onEvent, getToken])

  useEffect(() => {
    if (!enabled) return

    let closed = false
    let attempts = 0
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let ws: WebSocket | null = null

    function scheduleReconnect() {
      if (closed) return
      const delay = Math.min(30000, 1000 * 2 ** attempts)
      attempts += 1
      reconnectTimer = setTimeout(connect, delay)
    }

    function connect() {
      if (closed) return
      const port = process.env.NEXT_PUBLIC_WS_PORT ?? "3001"
      const proto =
        typeof window !== "undefined" && window.location.protocol === "https:"
          ? "wss"
          : "ws"
      const host = typeof window !== "undefined" ? window.location.hostname : "localhost"
      const url = `${proto}://${host}:${port}`

      setStatus("connecting")

      getTokenRef
        .current()
        .then((token) => {
          if (!token || closed) {
            scheduleReconnect()
            return
          }
          ws = new WebSocket(`${url}?token=${encodeURIComponent(token)}`)

          ws.onopen = () => {
            attempts = 0
            setStatus("open")
          }
          ws.onmessage = (msg) => {
            try {
              onEventRef.current(JSON.parse(msg.data) as RealtimeEvent)
            } catch {
              // ignore malformed frames
            }
          }
          ws.onclose = () => {
            setStatus("closed")
            scheduleReconnect()
          }
          ws.onerror = () => ws?.close()
        })
        .catch(() => scheduleReconnect())
    }

    connectRef.current = connect
    connect()

    return () => {
      closed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      ws?.close()
      connectRef.current = () => {}
    }
  }, [enabled])

  return { status }
}