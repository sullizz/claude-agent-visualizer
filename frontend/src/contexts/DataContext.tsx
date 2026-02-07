import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useSocket } from './SocketContext'
import { Team, Task, Agent, SocketMessage } from '../types'

interface DataContextType {
  teams: Team[]
  getTeam: (name: string) => Team | undefined
  getAgent: (teamName: string, agentId: string) => Agent | undefined
  getTask: (teamName: string, taskId: string) => Task | undefined
}

const DataContext = createContext<DataContextType | undefined>(undefined)

interface DataProviderProps {
  children: ReactNode
}

export function DataProvider({ children }: DataProviderProps) {
  const { socket } = useSocket()
  const [teams, setTeams] = useState<Team[]>([])

  useEffect(() => {
    if (!socket) return

    const handleMessage = (message: SocketMessage) => {
      switch (message.type) {
        case 'init':
          setTeams(message.data)
          break

        case 'team_created':
          setTeams(prev => [...prev, message.team])
          break

        case 'team_updated':
          setTeams(prev => prev.map(t => t.name === message.team.name ? message.team : t))
          break

        case 'team_deleted':
          setTeams(prev => prev.filter(t => t.name !== message.team.name))
          break

        case 'task_created':
        case 'task_updated':
          setTeams(prev => prev.map(team => {
            if (team.name === message.teamName) {
              const updatedTasks = message.type === 'task_created'
                ? [...team.tasks, message.task]
                : team.tasks.map(t => t.id === message.task.id ? message.task : t)
              return { ...team, tasks: updatedTasks }
            }
            return team
          }))
          break

        case 'task_deleted':
          setTeams(prev => prev.map(team => {
            if (team.name === message.teamName) {
              return { ...team, tasks: team.tasks.filter(t => t.id !== message.task.id) }
            }
            return team
          }))
          break

        case 'agent_added':
        case 'agent_updated':
          setTeams(prev => prev.map(team => {
            if (team.name === message.teamName) {
              const updatedMembers = message.type === 'agent_added'
                ? [...team.members, message.agent]
                : team.members.map(m => m.agentId === message.agent.agentId ? message.agent : m)
              return { ...team, members: updatedMembers }
            }
            return team
          }))
          break

        case 'agent_removed':
          setTeams(prev => prev.map(team => {
            if (team.name === message.teamName) {
              return { ...team, members: team.members.filter(m => m.agentId !== message.agent.agentId) }
            }
            return team
          }))
          break
      }
    }

    socket.on('message', handleMessage)

    return () => {
      socket.off('message', handleMessage)
    }
  }, [socket])

  const getTeam = useCallback((name: string) => {
    return teams.find(t => t.name === name)
  }, [teams])

  const getAgent = useCallback((teamName: string, agentId: string) => {
    const team = getTeam(teamName)
    return team?.members.find(m => m.agentId === agentId)
  }, [getTeam])

  const getTask = useCallback((teamName: string, taskId: string) => {
    const team = getTeam(teamName)
    return team?.tasks.find(t => t.id === taskId)
  }, [getTeam])

  return (
    <DataContext.Provider value={{ teams, getTeam, getAgent, getTask }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
