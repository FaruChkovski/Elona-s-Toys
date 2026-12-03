import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import dotenv from 'dotenv'
import { WebSocketServer } from 'ws'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// .env.local wins over .env; an exported shell variable wins over both.
if (existsSync('.env.local')) dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const PORT = Number(process.env.WS_PORT ?? 3001)
const SHARED_SECRET = process.env.WS_SHARED_SECRET

function serviceAccountFromEnv() {
  const blob = process.env.FIREBASE_SERVICE_ACCOUNT
  if (blob) {
    try {
      return JSON.parse(blob)
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT is not valid JSON.')
    }
  }
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, '\n') }
  }
  return null
}

function adminAuth() {
  const existing = getApps()
  if (existing.length > 0) return getAuth(existing[0])
  const sa = serviceAccountFromEnv()
  if (!sa) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT or FIREBASE_ADMIN_* vars.',
    )
  }
  return getAuth(initializeApp({ credential: cert(sa) }))
}

// All connected clients that passed the admin handshake.
const clients = new Set()

function broadcast(event) {
  const data = JSON.stringify(event)
  for (const ws of clients) {
    if (ws.readyState === ws.OPEN) ws.send(data)
  }
}

const server = createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/publish') {
    const secret = req.headers['x-ws-secret']
    if (!SHARED_SECRET || secret !== SHARED_SECRET) {
      res.writeHead(403).end('forbidden')
      return
    }
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      try {
        const event = JSON.parse(body)
        broadcast(event)
        res.writeHead(200).end('ok')
      } catch {
        res.writeHead(400).end('bad json')
      }
    })
    return
  }
  res.writeHead(404).end('not found')
})

const wss = new WebSocketServer({ noServer: true })

server.on('upgrade', async (req, socket, head) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
  const token = url.searchParams.get('token')
  if (!token) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n')
    socket.destroy()
    return
  }

  let decoded
  try {
    decoded = await adminAuth().verifyIdToken(token, true)
  } catch {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n')
    socket.destroy()
    return
  }

  if (decoded.role !== 'admin') {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n')
    socket.destroy()
    return
  }

  wss.handleUpgrade(req, socket, head, (ws) => {
    clients.add(ws)
    ws.on('close', () => clients.delete(ws))
    ws.on('error', () => clients.delete(ws))
  })
})

server.listen(PORT, () => {
  console.log(`Realtime ws server listening on :${PORT} (admins room)`)
  if (!SHARED_SECRET) {
    console.warn('WS_SHARED_SECRET is not set — /publish will reject all requests.')
  }
})