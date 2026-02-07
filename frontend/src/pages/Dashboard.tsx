import { useMemo } from 'react'
import { Row, Col, Card, Statistic, Table, Tag, Empty } from 'antd'
import { RobotOutlined, CheckCircleOutlined, ClockCircleOutlined, SyncOutlined } from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import { useData } from '../contexts/DataContext'
import { TaskStatus } from '../types'
import dayjs from 'dayjs'
import '../styles/DarkTable.css'

interface Stat {
  label: string
  value: number
  icon: React.ReactNode
  color: string
}

export default function Dashboard() {
  const { teams } = useData()

  const stats = useMemo<Stat[]>(() => {
    const allTasks = teams.flatMap(t => t.tasks)
    const allAgents = teams.flatMap(t => t.members)

    return [
      {
        label: 'Teams',
        value: teams.length,
        icon: <RobotOutlined />,
        color: '#3b82f6'
      },
      {
        label: 'Agents',
        value: allAgents.length,
        icon: <RobotOutlined />,
        color: '#8b5cf6'
      },
      {
        label: '总任务',
        value: allTasks.length,
        icon: <ClockCircleOutlined />,
        color: '#f59e0b'
      },
      {
        label: '已完成',
        value: allTasks.filter(t => t.status === 'completed').length,
        icon: <CheckCircleOutlined />,
        color: '#10b981'
      },
      {
        label: '进行中',
        value: allTasks.filter(t => t.status === 'in_progress').length,
        icon: <SyncOutlined spin />,
        color: '#06b6d4'
      },
      {
        label: '待处理',
        value: allTasks.filter(t => t.status === 'pending').length,
        icon: <ClockCircleOutlined />,
        color: '#6b7280'
      }
    ]
  }, [teams])

  const taskStatusChartOption = useMemo(() => {
    const allTasks = teams.flatMap(t => t.tasks)
    const statusCount: Record<TaskStatus, number> = {
      pending: 0,
      in_progress: 0,
      completed: 0,
      deleted: 0
    }

    allTasks.forEach(task => {
      statusCount[task.status]++
    })

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item'
      },
      legend: {
        bottom: '0%',
        left: 'center',
        textStyle: {
          color: '#9ca3af'
        }
      },
      series: [
        {
          name: '任务状态',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#1f2937',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold',
              color: '#f3f4f6'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: statusCount.pending, name: '待处理', itemStyle: { color: '#6b7280' } },
            { value: statusCount.in_progress, name: '进行中', itemStyle: { color: '#06b6d4' } },
            { value: statusCount.completed, name: '已完成', itemStyle: { color: '#10b981' } }
          ]
        }
      ]
    }
  }, [teams])

  const teamTaskChartOption = useMemo(() => {
    const teamData = teams.map(team => ({
      name: team.name,
      total: team.tasks.length,
      completed: team.tasks.filter(t => t.status === 'completed').length,
      inProgress: team.tasks.filter(t => t.status === 'in_progress').length,
      pending: team.tasks.filter(t => t.status === 'pending').length
    }))

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      legend: {
        data: ['已完成', '进行中', '待处理'],
        bottom: '0%',
        textStyle: {
          color: '#9ca3af'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: teamData.map(t => t.name),
        axisLabel: {
          color: '#9ca3af',
          interval: 0,
          rotate: teamData.length > 5 ? 45 : 0
        },
        axisLine: {
          lineStyle: {
            color: '#374151'
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#9ca3af'
        },
        axisLine: {
          lineStyle: {
            color: '#374151'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#374151'
          }
        }
      },
      series: [
        {
          name: '已完成',
          type: 'bar',
          stack: 'total',
          data: teamData.map(t => t.completed),
          itemStyle: { color: '#10b981' }
        },
        {
          name: '进行中',
          type: 'bar',
          stack: 'total',
          data: teamData.map(t => t.inProgress),
          itemStyle: { color: '#06b6d4' }
        },
        {
          name: '待处理',
          type: 'bar',
          stack: 'total',
          data: teamData.map(t => t.pending),
          itemStyle: { color: '#6b7280' }
        }
      ]
    }
  }, [teams])

  const recentTasksColumns = [
    {
      title: '任务',
      dataIndex: 'subject',
      key: 'subject',
      render: (text: string) => <span style={{ color: '#f3f4f6' }}>{text}</span>
    },
    {
      title: 'Team',
      dataIndex: 'teamName',
      key: 'teamName',
      render: (text: string) => <span style={{ color: '#9ca3af' }}>{text}</span>
    },
    {
      title: '执行者',
      dataIndex: 'owner',
      key: 'owner',
      render: (owner?: string) => owner ? <span style={{ color: '#9ca3af' }}>{owner}</span> : <span style={{ color: '#6b7280' }}>-</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: TaskStatus) => {
        const statusConfig: Record<TaskStatus, { color: string; text: string }> = {
          pending: { color: 'default', text: '待处理' },
          in_progress: { color: 'processing', text: '进行中' },
          completed: { color: 'success', text: '已完成' },
          deleted: { color: 'error', text: '已删除' }
        }
        const config = statusConfig[status]
        return <Tag color={config.color}>{config.text}</Tag>
      }
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (date?: string) => date ? dayjs(date).format('MM-DD HH:mm') : '-'
    }
  ]

  const recentTasks = useMemo(() => {
    return teams.flatMap(team =>
      team.tasks.map(task => ({
        ...task,
        teamName: team.name,
        key: task.id
      }))
    ).sort((a, b) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0
      const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0
      return dateB - dateA
    }).slice(0, 10)
  }, [teams])

  return (
    <div className="fade-in">
      <div className="app-header">
        <h1 className="header-title">Agent Teams 总大盘</h1>
        <p className="header-subtitle">实时监控所有 Agent 团队和任务状态</p>
      </div>

      <Row gutter={[16, 16]}>
        {stats.map(stat => (
          <Col xs={12} sm={8} md={4} key={stat.label}>
            <Card bordered={false} style={{ background: '#1f2937', borderColor: '#374151' }}>
              <Statistic
                title={<span style={{ color: '#9ca3af' }}>{stat.label}</span>}
                value={stat.value}
                prefix={stat.icon}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <div className="chart-container">
            <div className="chart-title">任务状态分布</div>
            {teams.length > 0 ? (
              <ReactECharts option={taskStatusChartOption} style={{ height: '300px' }} />
            ) : (
              <Empty description="暂无数据" style={{ color: '#6b7280' }} />
            )}
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="chart-container">
            <div className="chart-title">各 Team 任务分布</div>
            {teams.length > 0 ? (
              <ReactECharts option={teamTaskChartOption} style={{ height: '300px' }} />
            ) : (
              <Empty description="暂无数据" style={{ color: '#6b7280' }} />
            )}
          </div>
        </Col>
      </Row>

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-title">最近更新的任务</div>
        <Table
          columns={recentTasksColumns}
          dataSource={recentTasks}
          pagination={false}
          style={{ background: 'transparent' }}
          className="dark-table"
        />
      </div>
    </div>
  )
}
