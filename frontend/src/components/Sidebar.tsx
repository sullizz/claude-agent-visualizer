import { Link, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import { DashboardOutlined, TeamOutlined, RobotOutlined } from '@ant-design/icons'
import { useData } from '../contexts/DataContext'
import { useSocket } from '../contexts/SocketContext'
import './Sidebar.css'

const { Sider } = Layout

interface SidebarProps {
  teams: Array<{
    name: string
    description: string
  }>
}

export default function Sidebar({ teams }: SidebarProps) {
  const location = useLocation()
  const { connected } = useSocket()

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">总大盘</Link>
    },
    {
      key: 'teams-header',
      type: 'divider' as const,
      label: 'Teams'
    },
    ...teams.map(team => ({
      key: `/team/${team.name}`,
      icon: <TeamOutlined />,
      label: <Link to={`/team/${team.name}`}>{team.name}</Link>
    }))
  ]

  const getSelectedKey = () => {
    const path = location.pathname
    if (path === '/') return ['/']
    if (path.startsWith('/team/')) return [path]
    if (path.startsWith('/agent/')) {
      // Extract team name from agent path
      const match = path.match(/\/agent\/([^/]+)\//)
      if (match) return [`/team/${match[1]}`]
    }
    return []
  }

  return (
    <Sider width={250} style={{ background: '#111827', borderRight: '1px solid #374151' }}>
      <div style={{ padding: '20px', borderBottom: '1px solid #374151' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <RobotOutlined style={{ fontSize: '28px', color: '#3b82f6' }} />
          <div>
            <div style={{ color: '#f3f4f6', fontSize: '16px', fontWeight: 600 }}>
              Agent Visualizer
            </div>
            <div className={`connection-indicator ${connected ? 'connected' : 'disconnected'}`}>
              <span className="connection-dot"></span>
              {connected ? '已连接' : '未连接'}
            </div>
          </div>
        </div>
      </div>
      <Menu
        mode="inline"
        selectedKeys={getSelectedKey()}
        style={{ background: '#111827', border: 'none' }}
        items={menuItems}
      />
    </Sider>
  )
}
