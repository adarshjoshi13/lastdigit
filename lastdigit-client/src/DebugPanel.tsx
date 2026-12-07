/**
 * DebugPanel — Floating in-app network & error logger for APK debugging.
 * Shows a visible floating "🐞 Debug" badge.
 * Tap badge to open/close the log viewer.
 * No USB connection or Android Studio logcat required.
 */

import { useEffect, useState } from 'react'

interface LogEntry {
  id: number
  time: string
  type: 'FETCH' | 'ERROR'
  method?: string
  url: string
  requestHeaders?: Record<string, string>
  responseHeaders?: Record<string, string>
  status: number | null
  ok: boolean | null
  duration?: number | null
  error?: string | null
  responseSnippet?: string | null
}

let _logId = 0
const globalLogs: LogEntry[] = []
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach(fn => fn())
}

// Global fetch interceptor
if (typeof window !== 'undefined' && !(window as any).__fetchPatched) {
  (window as any).__fetchPatched = true
  const _originalFetch = window.fetch.bind(window)
  window.fetch = async function patchedFetch(input, init) {
    const url = typeof input === 'string' ? input : (input as Request).url
    const method = (init?.method ?? (typeof input !== 'string' ? (input as Request).method : 'GET') ?? 'GET').toUpperCase()
    
    // Extract request headers
    const reqHeaders: Record<string, string> = {}
    if (init?.headers) {
      if (init.headers instanceof Headers) {
        init.headers.forEach((val, key) => { reqHeaders[key] = val })
      } else if (Array.isArray(init.headers)) {
        init.headers.forEach(([key, val]) => { reqHeaders[key] = val })
      } else {
        Object.assign(reqHeaders, init.headers)
      }
    }

    const start = Date.now()
    const entry: LogEntry = {
      id: ++_logId,
      time: new Date().toLocaleTimeString(),
      type: 'FETCH',
      method,
      url,
      requestHeaders: Object.keys(reqHeaders).length > 0 ? reqHeaders : undefined,
      status: null,
      ok: null,
      duration: null,
      error: null,
      responseSnippet: null,
    }
    globalLogs.unshift(entry)
    if (globalLogs.length > 50) globalLogs.pop()
    notify()

    try {
      const res = await _originalFetch(input, init)
      entry.duration = Date.now() - start
      entry.status = res.status
      entry.ok = res.ok

      // Capture response headers
      const resHeaders: Record<string, string> = {}
      res.headers.forEach((val, key) => { resHeaders[key] = val })
      entry.responseHeaders = Object.keys(resHeaders).length > 0 ? resHeaders : undefined

      try {
        const clone = res.clone()
        const text = await clone.text()
        entry.responseSnippet = text.slice(0, 300)
      } catch {
        entry.responseSnippet = '(unable to read body)'
      }

      notify()
      return res
    } catch (err: unknown) {
      entry.duration = Date.now() - start
      entry.status = null
      entry.ok = false
      entry.error = err instanceof Error ? `${err.name}: ${err.message}` : String(err)
      notify()
      throw err
    }
  }

  // Intercept window errors
  window.addEventListener('error', (event) => {
    globalLogs.unshift({
      id: ++_logId,
      time: new Date().toLocaleTimeString(),
      type: 'ERROR',
      url: `${event.filename}:${event.lineno}`,
      status: null,
      ok: false,
      error: event.message,
    })
    if (globalLogs.length > 50) globalLogs.pop()
    notify()
  })

  // Intercept unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    globalLogs.unshift({
      id: ++_logId,
      time: new Date().toLocaleTimeString(),
      type: 'ERROR',
      url: 'Promise Rejection',
      status: null,
      ok: false,
      error: event.reason instanceof Error ? event.reason.message : String(event.reason),
    })
    if (globalLogs.length > 50) globalLogs.pop()
    notify()
  })
}

export default function DebugPanel() {
  const [visible, setVisible] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([...globalLogs])
  const [expanded, setExpanded] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const refresh = () => setLogs([...globalLogs])
    listeners.add(refresh)
    return () => { listeners.delete(refresh) }
  }, [])

  const errorCount = logs.filter(l => l.ok === false || l.error || (l.status && l.status >= 400)).length

  function copyAllLogs() {
    const text = JSON.stringify({
      apiUrl: import.meta.env.VITE_API_URL,
      origin: window.location.origin,
      href: window.location.href,
      logs: logs,
    }, null, 2)

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {
      alert('Could not copy automatically. See logs on screen.')
    })
  }

  return (
    <>
      {/* Floating Debug Button on Screen */}
      <button
        onClick={() => setVisible(v => !v)}
        style={{
          position: 'fixed',
          bottom: '18px',
          right: '18px',
          zIndex: 99998,
          background: errorCount > 0 ? '#dc2626' : '#2563eb',
          color: '#ffffff',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '24px',
          padding: '8px 14px',
          fontSize: '12px',
          fontWeight: 'bold',
          boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span>🐞 Logs</span>
        <span style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '1px 6px',
          borderRadius: '10px',
          fontSize: '11px',
        }}>
          {logs.length}{errorCount > 0 ? ` (${errorCount} err)` : ''}
        </span>
      </button>

      {/* Fullscreen Debug Log Modal */}
      {visible && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: '#0d1117',
          color: '#c9d1d9',
          zIndex: 99999,
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'monospace',
          fontSize: '11px',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 12px',
            background: '#161b22',
            borderBottom: '1px solid #30363d',
          }}>
            <span style={{ color: '#58a6ff', fontWeight: 'bold', fontSize: '13px' }}>
              Real-time Logs ({logs.length})
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={copyAllLogs}
                style={{
                  background: '#238636',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
              <button
                onClick={() => { globalLogs.length = 0; setLogs([]); setExpanded(null) }}
                style={{
                  background: '#21262d',
                  color: '#c9d1d9',
                  border: '1px solid #30363d',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
              <button
                onClick={() => setVisible(false)}
                style={{
                  background: '#da3633',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                ✕ Close
              </button>
            </div>
          </div>

          {/* Diagnostic Info Bar */}
          <div style={{
            background: '#1c2128',
            padding: '6px 12px',
            borderBottom: '1px solid #30363d',
            fontSize: '10px',
            lineHeight: 1.5,
          }}>
            <div><strong style={{ color: '#8b949e' }}>VITE_API_URL:</strong> <span style={{ color: '#e3b341' }}>{import.meta.env.VITE_API_URL || '(empty)'}</span></div>
            <div><strong style={{ color: '#8b949e' }}>Window Origin:</strong> <span style={{ color: '#58a6ff' }}>{window.location.origin}</span></div>
          </div>

          {/* Log List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {logs.length === 0 ? (
              <div style={{ color: '#8b949e', textAlign: 'center', marginTop: '40px' }}>
                No network requests or errors recorded yet.<br/>Interact with the app to generate logs.
              </div>
            ) : (
              logs.map(entry => {
                const isError = entry.ok === false || entry.error || (entry.status && entry.status >= 400)
                const isSuccess = entry.ok === true && (!entry.status || entry.status < 400)
                const badgeColor = isError ? '#f85149' : isSuccess ? '#3fb950' : '#d29922'

                return (
                  <div
                    key={entry.id}
                    onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
                    style={{
                      background: '#161b22',
                      border: `1px solid ${isError ? '#f85149' : '#30363d'}`,
                      borderLeft: `4px solid ${badgeColor}`,
                      borderRadius: '6px',
                      marginBottom: '8px',
                      padding: '8px 10px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#8b949e' }}>{entry.time}</span>
                      <span style={{
                        color: badgeColor,
                        fontWeight: 'bold',
                        background: 'rgba(255,255,255,0.06)',
                        padding: '1px 6px',
                        borderRadius: '4px',
                      }}>
                        {entry.type === 'ERROR' ? 'JS ERROR' : (entry.status ?? (entry.error ? 'FAILED' : 'PENDING'))}
                        {entry.duration != null ? ` · ${entry.duration}ms` : ''}
                      </span>
                    </div>

                    <div style={{ color: '#c9d1d9', marginTop: '4px', wordBreak: 'break-all' }}>
                      {entry.method && <strong style={{ color: '#58a6ff', marginRight: '6px' }}>{entry.method}</strong>}
                      {entry.url}
                    </div>

                    {isError && (
                      <div style={{ color: '#f85149', marginTop: '4px', fontWeight: 'bold' }}>
                        ❌ {entry.error || `HTTP ${entry.status}`}
                      </div>
                    )}

                    {expanded === entry.id && (
                      <div style={{
                        marginTop: '8px',
                        paddingTop: '8px',
                        borderTop: '1px solid #30363d',
                      }}>
                        <div style={{ color: '#8b949e', marginBottom: '4px' }}>Full Details:</div>
                        <pre style={{
                          background: '#0d1117',
                          padding: '8px',
                          borderRadius: '4px',
                          overflowX: 'auto',
                          fontSize: '10px',
                          color: '#c9d1d9',
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                        }}>
                          {JSON.stringify(entry, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </>
  )
}
