import React from 'react';
import { Card, Row, Col, Table, Tag, Progress } from 'antd';
import { useStore } from '../store';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { CheckCircleOutlined, SyncOutlined, CloseCircleOutlined, ExclamationCircleOutlined, InfoCircleOutlined, WarningOutlined } from '@ant-design/icons';

export const Dashboard: React.FC = () => {
  const { agents, tasks, alerts } = useStore();

  const runningAgents = agents.filter(a => a.status === 'running').length;
  const busyAgents = agents.filter(a => a.status === 'busy').length;
  const errorAgents = agents.filter(a => a.status === 'error').length;
  const offlineAgents = agents.filter(a => a.status === 'offline').length;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'running': return <Tag icon={<CheckCircleOutlined />} color="success">运行中</Tag>;
      case 'busy': return <Tag icon={<SyncOutlined spin />} color="processing">忙碌</Tag>;
      case 'error': return <Tag icon={<CloseCircleOutlined />} color="error">错误</Tag>;
      case 'offline': return <Tag icon={<ExclamationCircleOutlined />} color="default">离线</Tag>;
      default: return <Tag>{status}</Tag>;
    }
  };

  const getTaskStatusTag = (status: string) => {
    switch (status) {
      case 'completed': return <Tag color="success">已完成</Tag>;
      case 'in_progress': return <Tag color="processing">进行中</Tag>;
      case 'failed': return <Tag color="error">失败</Tag>;
      default: return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    { title: '任务', dataIndex: 'description', key: 'description', render: (text: string) => <span className="font-medium text-slate-800">{text}</span> },
    { title: '状态', dataIndex: 'status', key: 'status', render: getTaskStatusTag },
    { title: '发起人', dataIndex: 'initiator', key: 'initiator' },
    { 
      title: '开始时间', 
      dataIndex: 'startTime', 
      key: 'startTime',
      render: (time: string) => <span className="text-slate-500 text-sm">{formatDistanceToNow(new Date(time), { addSuffix: true, locale: zhCN })}</span>
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">系统仪表盘</h1>
        <Tag color="success" className="text-sm px-3 py-1 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 font-medium">系统状态: 健康</Tag>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-sm hover:shadow-md transition-shadow rounded-2xl border-slate-200/60">
          <div className="text-slate-500 text-sm font-medium mb-1">总任务数</div>
          <div className="text-3xl font-bold text-slate-800">{totalTasks}</div>
          <div className="mt-2 text-sm text-slate-500">
            <span className="text-emerald-500 font-medium">{completedTasks}</span> 已完成
          </div>
        </Card>
        
        <Card className="shadow-sm hover:shadow-md transition-shadow rounded-2xl border-slate-200/60">
          <div className="text-slate-500 text-sm font-medium mb-1">运行中 Agent</div>
          <div className="text-3xl font-bold text-slate-800">{runningAgents + busyAgents} <span className="text-lg text-slate-400 font-normal">/ {agents.length}</span></div>
          <div className="mt-2">
            <Progress percent={Math.round(((runningAgents + busyAgents) / agents.length) * 100)} size="small" status="active" strokeColor="#6366f1" />
          </div>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow rounded-2xl border-slate-200/60">
          <div className="text-slate-500 text-sm font-medium mb-1">异常 Agent</div>
          <div className="text-3xl font-bold text-rose-600">{errorAgents}</div>
          <div className="mt-2 text-sm text-slate-500">
            需关注
          </div>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow rounded-2xl border-slate-200/60">
          <div className="text-slate-500 text-sm font-medium mb-1">进行中任务</div>
          <div className="text-3xl font-bold text-blue-600">{inProgressTasks}</div>
          <div className="mt-2 text-sm text-slate-500">
            实时追踪中
          </div>
        </Card>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title={<span className="font-bold text-slate-800">最近任务</span>} className="shadow-sm rounded-2xl border-slate-200/60 body-no-padding overflow-hidden">
            <Table 
              dataSource={tasks.slice(0, 5)} 
              columns={columns} 
              rowKey="taskId" 
              pagination={false}
              size="middle"
              className="border-t border-slate-100"
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={<span className="font-bold text-slate-800">Agent 状态概览</span>} className="shadow-sm rounded-2xl border-slate-200/60">
            <div className="space-y-4">
              {agents.map(agent => (
                <div key={agent.agentId} className="flex justify-between items-center border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-800">{agent.name}</span>
                    <span className="text-xs text-slate-400 font-mono">{agent.agentId}</span>
                  </div>
                  {getStatusTag(agent.status)}
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {alerts.length > 0 && (
        <Card title={<span className="font-bold text-slate-800">最新告警</span>} className="shadow-sm rounded-2xl border-slate-200/60">
          <div className="space-y-3">
            {alerts.slice(0, 3).map(alert => {
              const isCritical = alert.severity === 'critical';
              const isWarning = alert.severity === 'warning';
              return (
                <div key={alert.alertId} className={`p-4 rounded-xl border flex items-start gap-3 ${
                  isCritical ? 'bg-rose-50 border-rose-200 text-rose-800' : 
                  isWarning ? 'bg-amber-50 border-amber-200 text-amber-800' : 
                  'bg-blue-50 border-blue-200 text-blue-800'
                }`}>
                  <div className="mt-0.5">
                    {isCritical ? <CloseCircleOutlined className="text-rose-500" /> : 
                     isWarning ? <WarningOutlined className="text-amber-500" /> : 
                     <InfoCircleOutlined className="text-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{alert.details.message}</div>
                    <div className={`text-xs mt-1 ${isCritical ? 'text-rose-600/70' : isWarning ? 'text-amber-600/70' : 'text-blue-600/70'}`}>
                      {formatDistanceToNow(new Date(alert.triggerTime), { addSuffix: true, locale: zhCN })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
