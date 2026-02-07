import { useParams, Link } from 'react-router-dom'
import { Row, Col, Card, Tag, Progress, Empty, Typography } from 'antd'
import { RobotOutlined, ArrowLeftOutlined, TeamOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useData } from '../contexts/DataContext'
import { TaskStatus } from '../types'
import dayjs from 'dayjs'

const { Title, Text } = Typography

export default function TeamDetail() {
  const { teamName } = useParams<{ teamName: string }>()
  const { getTeam } = useData()
  const team = getTeam(teamName || '')

  if (!team) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🤖</div>
        <div className="empty-state-text">Team not found</div>
      </div>
    )
  }

  const completedTasks = team.tasks.filter(t => t.status === 'completed').length
  const totalTasks = team.tasks.length
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const statusChartOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical' as const,
      right: '10%',
      top: 'center',
      textStyle: {
        color: '#9ca3af'
      }
    },
    series: [
      {
        name: '任务状态',
        type: 'pie' as const,
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#1f2937',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside',
          color: '#9ca3af',
          formatter: '{b}: {c}'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
            color: '#f3f4f6'
          }
        },
        data: [
          { value: team.tasks.filter(t => t.status === 'pending').length, name: '待处理', itemStyle: { color: '#6b7280' } },
          { value: team.tasks.filter(t => t.status === 'in_progress').length, name: '进行中', itemStyle: { color: '#06b6d4' } },
          { value: team.tasks.filter(t => t.status === 'completed').length, name: '已完成', itemStyle: { color: '#10b981' } }
        ]
      }
    ]
  }

  const statusConfig: Record<TaskStatus, { color: string; text: string }> = {
    pending: { color: 'default', text: '待处理' },
    in_progress: { color: 'processing', text: '进行中' },
    completed: { color: 'success', text: '已完成' },
    deleted: { color: 'error', text: '已删除' }
  }

  return (
    <div className="fade-in">
      <Link to="/" style={{ color: '#9ca3af', marginBottom: '16px', display: 'inline-block' }}>
        <ArrowLeftOutlined /> 返回总大盘
      </Link>

      <div className="app-header">
        <Title level={2} style={{ color: '#f3f4f6', margin: 0 }}>
          <TeamOutlined style={{ marginRight: '12px' }} />
          {team.name}
        </Title>
        <Text style={{ color: '#9ca3af' }}>{team.description}</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <RobotOutlined style={{ fontSize: '36px', color: '#8b5cf6', marginBottom: '12px' }} />
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f3f4f6' }}>
                {team.members.length}
              </div>
              <div style={{ color: '#9ca3af' }}>Agents</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f3f4f6' }}>
                {totalTasks}
              </div>
              <div style={{ color: '#9ca3af' }}>总任务</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                {completedTasks}
              </div>
              <div style={{ color: '#9ca3af' }}>已完成</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#06b6d4' }}>
                {team.tasks.filter(t => t.status === 'in_progress').length}
              </div>
              <div style={{ color: '#9ca3af' }}>进行中</div>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={8}>
          <div className="chart-container">
            <div className="card-title">任务进度</div>
            <Progress
              type="circle"
              percent={progress}
              strokeColor={{
                '0%': '#10b981',
                '100%': '#059669'
              }}
              size={200}
              style={{ display: 'flex', justifyContent: 'center' }}
            />
          </div>
        </Col>
        <Col xs={24} lg={8}>
          <div className="chart-container">
            <div className="card-title">任务状态分布</div>
            <ReactECharts option={statusChartOption} style={{ height: '250px' }} />
          </div>
        </Col>
        <Col xs={24} lg={8}>
          <div className="chart-container">
            <div className="card-title">创建时间</div>
            <div style={{ fontSize: '18px', color: '#f3f4f6', textAlign: 'center', marginTop: '60px' }}>
              {dayjs(team.createdAt).format('YYYY-MM-DD HH:mm')}
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <div className="card">
            <div className="card-title">Agents ({team.members.length})</div>
            {team.members.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {team.members.map(agent => (
                  <Link
                    key={agent.agentId}
                    to={`/agent/${team.name}/${agent.agentId}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="agent-card">
                      <div className="agent-header">
                        <div>
                          <div className="agent-name">{agent.name}</div>
                          <div className="agent-type">{agent.agentType}</div>
                        </div>
                        <Tag color={agent.status === 'working' ? 'success' : 'default'}>
                          {agent.status === 'working' ? '工作中' : '空闲'}
                        </Tag>
                      </div>
                      {agent.currentTask && (
                        <div style={{ marginTop: '12px' }}>
                          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                            当前任务:
                          </div>
                          <div style={{ color: '#f3f4f6', fontSize: '13px' }}>
                            {agent.currentTask.subject}
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty description="暂无 Agents" style={{ color: '#6b7280' }} />
            )}
          </div>
        </Col>

        <Col xs={24} lg={12}>
          <div className="card">
            <div className="card-title">任务列表 ({team.tasks.length})</div>
            {team.tasks.length > 0 ? (
              <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                {team.tasks.map(task => (
                  <div key={task.id} className={`task-item ${task.status}`}>
                    <div className="task-title">{task.subject}</div>
                    <div className="task-description">
                      {task.description.length > 100
                        ? task.description.substring(0, 100) + '...'
                        : task.description}
                    </div>
                    <div className="task-meta">
                      <span>状态: {statusConfig[task.status].text}</span>
                      {task.owner && <span>执行者: {task.owner}</span>}
                      {task.updatedAt && (
                        <span>更新: {dayjs(task.updatedAt).format('MM-DD HH:mm')}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无任务" style={{ color: '#6b7280' }} />
            )}
          </div>
        </Col>
      </Row>
    </div>
  )
}
