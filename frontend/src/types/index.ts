export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'deleted'

export type AgentStatus = 'idle' | 'working'

export interface Task {
  id: string
  subject: string
  description: string
  status: TaskStatus
  owner?: string
  blockedBy: string[]
  blocks: string[]
  activeForm?: string
  createdAt?: string
  updatedAt?: string
}

export interface Agent {
  name: string
  agentId: string
  agentType: string
  status: AgentStatus
  currentTask?: Task
}

export interface Team {
  name: string
  description: string
  agentType: string
  createdAt: string
  members: Agent[]
  tasks: Task[]
}

export interface TaskUpdate {
  type: 'task_created' | 'task_updated' | 'task_deleted'
  teamName: string
  task: Task
}

export interface AgentUpdate {
  type: 'agent_added' | 'agent_updated' | 'agent_removed'
  teamName: string
  agent: Agent
}

export interface TeamUpdate {
  type: 'team_created' | 'team_updated' | 'team_deleted'
  team: Team
}

export type SocketMessage = TaskUpdate | AgentUpdate | TeamUpdate | { type: 'init'; data: Team[] }
