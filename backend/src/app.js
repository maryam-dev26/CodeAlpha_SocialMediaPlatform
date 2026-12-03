import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

import { getDBStatus } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import postRoutes from './routes/postRoutes.js'

const app = express()

app.set('trust proxy', 1)
app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

//temporary: remove after testing
app.get('/api/ip', (req, res) => {
  res.json({
    ip: req.ip,
    forwardedFor: req.headers['x-forwarded-for'],
    forwarded: req.headers['forwarded'],
  })
})
app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)

app.get('/api/health', (req, res) => {
  const database = getDBStatus()

  res.status(database === 'connected' ? 200 : 503).json({
    status: database === 'connected' ? 'ok' : 'degraded',
    server: 'running',
    database,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

export default app
