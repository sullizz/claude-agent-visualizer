import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout, message } from 'antd'
import Dashboard from './pages/Dashboard'
import AgentDetail from './pages/AgentDetail'
import TeamDetail from './pages/TeamDetail'
import { SocketProvider, useSocket } from './contexts/SocketContext'
import { DataProvider, useData } from './contexts/DataContext'
import Sidebar from './components/Sidebar'
import './App.css'

const { Content } = Layout

function AppContent() {
  const { connected } = useSocket()
  const { teams } = useData()

  return (
    <Layout style={{ minHeight: '100vh', background: '#0f1419' }}>
      <Sidebar teams={teams} />
      <Layout style={{ background: '#0f1419' }}>
        <Content style={{ padding: '24px', overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/team/:teamName" element={<TeamDetail />} />
            <Route path="/agent/:teamName/:agentId" element={<AgentDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

function App() {
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')

  useEffect(() => {
    // Show connection status message
    if (connectionStatus === 'connected') {
      message.success('已连接到服务器', 2)
    } else if (connectionStatus === 'disconnected') {
      message.error('与服务器断开连接，正在重连...', 3)
    }
  }, [connectionStatus])

  return (
    <SocketProvider onConnectionChange={setConnectionStatus}>
      <DataProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </DataProvider>
    </SocketProvider>
  )
}

export default App
