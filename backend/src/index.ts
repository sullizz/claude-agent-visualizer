import express from 'express'
import { createServer } from 'http'
import { Server, Socket } from 'socket.io'
import cors from 'cors'
import chokidar from 'chokidar'
import * as yaml from 'js-yaml'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

const app = express()
const httpServer = createServer(app)

app.use(cors())
app.use(express.json())

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:8080'],
    credentials: true
  }
})

const PORT = 3001

interface Task {
  id: string
  subject: string
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'deleted'
  owner?: string
  blockedBy: string[]
  blocks: string[]
  activeForm?: string
  createdAt?: string
  updatedAt?: string
}

interface Agent {
  name: string
  agentId: string
  agentType: string
}

interface Team {
  name: string
  description?: string
  agentType?: string
  createdAt?: string
  members: Agent[]
  tasks: Task[]
}

interface TeamConfig {
  members: Array<{
    name: string
    agentId: string
    agentType: string
  }>
}

interface TaskData {
  id: string
  subject?: string
  description?: string
  status?: string
  owner?: string
  blockedBy?: string[]
  blocks?: string[]
  activeForm?: string
  createdAt?: string
  updatedAt?: string
  metadata?: Record<string, any>
}

// Store teams data
const teams = new Map<string, Team>()
const clients = new Set<Socket>()

// Paths to watch
const homeDir = os.homedir()
const teamsDir = path.join(homeDir, '.claude', 'teams')
const tasksDir = path.join(homeDir, '.claude', 'tasks')

// Read team config
function readTeamConfig(teamName: string): TeamConfig | null {
  const configPath = path.join(teamsDir, teamName, 'config.json')
  try {
    const content = fs.readFileSync(configPath, 'utf-8')
    return JSON.parse(content)
  } catch {
    return null
  }
}

// Read all tasks for a team
function readTeamTasks(teamName: string): Task[] {
  const teamTaskDir = path.join(tasksDir, teamName)
  const tasks: Task[] = []

  try {
    if (!fs.existsSync(teamTaskDir)) {
      return tasks
    }

    const files = fs.readdirSync(teamTaskDir)
    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const filePath = path.join(teamTaskDir, file)
          const content = fs.readFileSync(filePath, 'utf-8')
          const data: TaskData = JSON.parse(content)

          // Skip deleted tasks
          if (data.status === 'deleted') {
            continue
          }

          tasks.push({
            id: data.id,
            subject: data.subject || 'Untitled Task',
            description: data.description || '',
            status: (data.status as Task['status']) || 'pending',
            owner: data.owner,
            blockedBy: data.blockedBy || [],
            blocks: data.blocks || [],
            activeForm: data.activeForm,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
          })
        } catch (err) {
          console.error(`Error reading task file ${file}:`, err)
        }
      }
    }
  } catch (err) {
    console.error(`Error reading tasks for team ${teamName}:`, err)
  }

  return tasks
}

// Build team data from files
function buildTeamData(teamName: string): Team | null {
  const config = readTeamConfig(teamName)
  if (!config) {
    return null
  }

  const tasks = readTeamTasks(teamName)

  // Find current task for each agent
  // Note: task.owner may be just the agent name (e.g., "frontend-dev")
  // while agentId includes the team suffix (e.g., "frontend-dev@team-name")
  // So we need to extract the agent name from agentId for matching
  const members = config.members.map(member => {
    const agentName = member.agentId.split('@')[0] // Extract name from "name@team" format
    const currentTask = tasks.find(t =>
      (t.owner === member.agentId || t.owner === agentName) && t.status === 'in_progress'
    )
    return {
      ...member,
      status: currentTask ? 'working' : 'idle',
      currentTask
    }
  })

  // Try to read team metadata
  let teamMeta: { description?: string; agentType?: string; createdAt?: string } = {}
  const metaPath = path.join(teamsDir, teamName, 'config.json')
  try {
    const content = fs.readFileSync(metaPath, 'utf-8')
    const data = JSON.parse(content)
    teamMeta = {
      description: data.description,
      agentType: data.agent_type || data.agentType,
      createdAt: data.created_at || data.createdAt
    }
  } catch {
    // Ignore metadata read errors
  }

  return {
    name: teamName,
    description: teamMeta.description || '',
    agentType: teamMeta.agentType || 'general-purpose',
    createdAt: teamMeta.createdAt || new Date().toISOString(),
    members,
    tasks
  }
}

// Initialize all teams
function initializeTeams() {
  try {
    if (fs.existsSync(teamsDir)) {
      const teamFolders = fs.readdirSync(teamsDir, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name)

      for (const teamName of teamFolders) {
        const team = buildTeamData(teamName)
        if (team) {
          teams.set(teamName, team)
        }
      }
    }

    console.log(`Initialized ${teams.size} teams`)
  } catch (err) {
    console.error('Error initializing teams:', err)
  }
}

// Broadcast to all clients
function broadcast(message: any) {
  for (const client of clients) {
    client.emit('message', message)
  }
}

// Watch for changes
function watchFiles() {
  const teamWatcher = chokidar.watch(path.join(teamsDir, '*'), {
    ignored: /(^|[\/\\])\../,
    persistent: true
  })

  const taskWatcher = chokidar.watch(path.join(tasksDir, '*', '*.json'), {
    ignored: /(^|[\/\\])\../,
    persistent: true
  })

  teamWatcher.on('all', (eventType, filePath) => {
    const teamName = path.basename(path.dirname(filePath))
    if (teamName === 'teams') return

    // Debounce rapid changes
    setTimeout(() => {
      const team = buildTeamData(teamName)
      if (team) {
        const isNew = !teams.has(teamName)
        teams.set(teamName, team)
        broadcast({
          type: isNew ? 'team_created' : 'team_updated',
          team
        })
      } else if (teams.has(teamName)) {
        teams.delete(teamName)
        broadcast({
          type: 'team_deleted',
          team: { name: teamName }
        } as any)
      }
    }, 100)
  })

  taskWatcher.on('all', (eventType, filePath) => {
    const teamName = path.basename(path.dirname(filePath))
    const taskId = path.basename(filePath, '.json')

    // Debounce rapid changes
    setTimeout(() => {
      const team = buildTeamData(teamName)
      if (team) {
        teams.set(teamName, team)

        const task = team.tasks.find(t => t.id === taskId)
        if (task) {
          broadcast({
            type: 'task_updated',
            teamName,
            task
          })
        } else {
          // Task was likely deleted
          broadcast({
            type: 'task_deleted',
            teamName,
            task: { id: taskId }
          } as any)
        }
      }
    }, 100)
  })
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  clients.add(socket)

  // Send initial data
  socket.emit('message', {
    type: 'init',
    data: Array.from(teams.values())
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
    clients.delete(socket)
  })

  socket.on('message', (data) => {
    // Handle any messages from client
    console.log('Received message from client:', data)
  })
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', teams: teams.size })
})

// Get all teams
app.get('/api/teams', (req, res) => {
  res.json(Array.from(teams.values()))
})

// Get specific team
app.get('/api/teams/:name', (req, res) => {
  const team = teams.get(req.params.name)
  if (team) {
    res.json(team)
  } else {
    res.status(404).json({ error: 'Team not found' })
  }
})

// Start server
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Watching teams in: ${teamsDir}`)
  console.log(`Watching tasks in: ${tasksDir}`)

  initializeTeams()
  watchFiles()
})
