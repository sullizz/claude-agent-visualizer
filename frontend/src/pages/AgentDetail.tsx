import { useParams, Link } from 'react-router-dom'
import { Row, Col, Card, Tag, Timeline, Empty, Typography, Badge } from 'antd'
import { RobotOutlined, ArrowLeftOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { useData } from '../contexts/DataContext'
import { TaskStatus } from '../types'
import dayjs from 'dayjs'

const { Title, Text, Paragraph } = Typography

export default function AgentDetail() {
  const { teamName, agentId } = useParams<{ teamName: string; agentId: string }>()
  const { getTeam, getAgent } = useData()

  const team = getTeam(teamName || '')
  const agent = getAgent(teamName || '', agentId || '')

  if (!team || !agent) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🤖</div>
        <div className="empty-state-text">Agent not found</div>
      </div>
    )
  }

  const agentTasks = team.tasks.filter(t => t.owner === agent.agentId)
  const completedTasks = agentTasks.filter(t => t.status === 'completed').length
  const inProgressTasks = agentTasks.filter(t => t.status === 'in_progress').length
  const pendingTasks = agentTasks.filter(t => t.status === 'pending').length

  const tasksTimeline = agentTasks
    .sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
      return dateB - dateA
    })
    .slice(0, 10)

  const statusConfig: Record<TaskStatus, { color: string; text: string; icon: string }> = {
    pending: { color: 'default', text: '待处理', icon: '⏳' },
    in_progress: { color: 'processing', text: '进行中', icon: '🔄' },
    completed: { color: 'success', text: '已完成', icon: '✅' },
    deleted: { color: 'error', text: '已删除', icon: '🗑️' }
  }

  return (
    <div className="fade-in">
      <Link to={`/team/${team.name}`} style={{ color: '#9ca3af', marginBottom: '16px', display: 'inline-block' }}>
        <ArrowLeftOutlined /> 返回 {team.name}
      </Link>

      <div className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Title level={2} style={{ color: '#f3f4f6', margin: 0 }}>
              <RobotOutlined style={{ marginRight: '12px' }} />
              {agent.name}
            </Title>
            <Text style={{ color: '#9ca3af' }}>{agent.agentType}</Text>
          </div>
          <Badge
            status={agent.status === 'working' ? 'processing' : 'default'}
            text={
              <span style={{ color: '#9ca3af', fontSize: '16px' }}>
                {agent.status === 'working' ? '工作中' : '空闲'}
              </span>
            }
          />
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f3f4f6' }}>
                {agentTasks.length}
              </div>
              <div style={{ color: '#9ca3af' }}>总任务</div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                {completedTasks}
              </div>
              <div style={{ color: '#9ca3af' }}>已完成</div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#06b6d4' }}>
                {inProgressTasks}
              </div>
              <div style={{ color: '#9ca3af' }}>进行中</div>
            </div>
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6b7280' }}>
                {pendingTasks}
              </div>
              <div style={{ color: '#9ca3af' }}>待处理</div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <div className="card">
            <div className="card-title">当前任务</div>
            {agent.currentTask ? (
              <div className="task-item" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <Tag color={statusConfig[agent.currentTask.status].color}>
                    {statusConfig[agent.currentTask.status].icon} {statusConfig[agent.currentTask.status].text}
                  </Tag>
                  {agent.currentTask.updatedAt && (
                    <span style={{ color: '#6b7280', fontSize: '12px' }}>
                      <ClockCircleOutlined /> {dayjs(agent.currentTask.updatedAt).format('MM-DD HH:mm')}
                    </span>
                  )}
                </div>
                <div className="task-title" style={{ fontSize: '16px', marginBottom: '8px' }}>
                  {agent.currentTask.subject}
                </div>
                <div className="task-description">
                  {agent.currentTask.description}
                </div>
                {agent.currentTask.activeForm && (
                  <div style={{ marginTop: '12px', padding: '8px 12px', background: '#1f2937', borderRadius: '4px' }}>
                    <span style={{ color: '#06b6d4', fontSize: '13px' }}>
                      💭 {agent.currentTask.activeForm}...
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <Empty description="当前无任务" style={{ color: '#6b7280' }} />
            )}
          </div>

          <div className="card" style={{ marginTop: '20px' }}>
            <div className="card-title">Agent 信息</div>
            <div style={{ color: '#9ca3af', lineHeight: '1.8' }}>
              <div><span style={{ color: '#6b7280' }}>ID:</span> {agent.agentId}</div>
              <div><span style={{ color: '#6b7280' }}>类型:</span> {agent.agentType}</div>
              <div><span style={{ color: '#6b7280' }}>所属团队:</span> {team.name}</div>
              <div><span style={{ color: '#6b7280' }}>状态:</span> {agent.status === 'working' ? '工作中' : '空闲'}</div>
            </div>
          </div>
        </Col>

        <Col xs={24} lg={12}>
          <div className="card">
            <div className="card-title">最近任务历史</div>
            {tasksTimeline.length > 0 ? (
              <Timeline
                mode="left"
                items={tasksTimeline.map(task => ({
                  label: task.updatedAt ? dayjs(task.updatedAt).format('MM-DD HH:mm') : '',
                  color: task.status === 'completed' ? 'green' : task.status === 'in_progress' ? 'blue' : 'gray',
                  children: (
                    <div style={{ paddingBottom: '16px' }}>
                      <div style={{ marginBottom: '4px' }}>
                        <Tag color={statusConfig[task.status].color} style={{ marginBottom: '8px' }}>
                          {statusConfig[task.status].icon} {statusConfig[task.status].text}
                        </Tag>
                      </div>
                      <div style={{ color: '#f3f4f6', fontWeight: 500, marginBottom: '4px' }}>
                        {task.subject}
                      </div>
                      <div style={{ color: '#9ca3af', fontSize: '12px', lineHeight: '1.5' }}>
                        {task.description.length > 80
                          ? task.description.substring(0, 80) + '...'
                          : task.description}
                      </div>
                    </div>
                  )
                }))}
              />
            ) : (
              <Empty description="暂无任务历史" style={{ color: '#6b7280' }} />
            )}
          </div>
        </Col>
      </Row>

      {agentTasks.length > 0 && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-title">所有任务 ({agentTasks.length})</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '12px' }}>
            {agentTasks.map(task => (
              <div key={task.id} className={`task-item ${task.status}`} style={{ margin: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <Tag color={statusConfig[task.status].color}>
                    {statusConfig[task.status].icon} {statusConfig[task.status].text}
                  </Tag>
                  {task.updatedAt && (
                    <span style={{ color: '#6b7280', fontSize: '11px' }}>
                      {dayjs(task.updatedAt).format('MM-DD HH:mm')}
                    </span>
                  )}
                </div>
                <div className="task-title" style={{ fontSize: '14px' }}>
                  {task.subject}
                </div>
                <div className="task-description" style={{ fontSize: '12px' }}>
                  {task.description.length > 60
                    ? task.description.substring(0, 60) + '...'
                    : task.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
