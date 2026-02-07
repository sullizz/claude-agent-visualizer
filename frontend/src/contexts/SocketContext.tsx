import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { SocketMessage } from '../types'

interface SocketContextType {
  socket: Socket | null
  connected: boolean
  sendMessage: (message: any) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

interface SocketProviderProps {
  children: ReactNode
  onConnectionChange?: (status: 'connecting' | 'connected' | 'disconnected') => void
}

export function SocketProvider({ children, onConnectionChange }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const socketInstance = io('http://localhost:3001', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10
    })

    socketInstance.on('connect', () => {
      setConnected(true)
      onConnectionChange?.('connected')
    })

    socketInstance.on('disconnect', () => {
      setConnected(false)
      onConnectionChange?.('disconnected')
    })

    socketInstance.on('reconnect_attempt', () => {
      onConnectionChange?.('connecting')
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [onConnectionChange])

  const sendMessage = useCallback((message: any) => {
    if (socket?.connected) {
      socket.emit('message', message)
    }
  }, [socket])

  return (
    <SocketContext.Provider value={{ socket, connected, sendMessage }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
