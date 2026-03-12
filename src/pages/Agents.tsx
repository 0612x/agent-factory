import React, { useState } from 'react';
import { Card, Input, Select, Table, Tag, Button, Space, message } from 'antd';
import { useStore } from '../store';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { PlayCircleOutlined, StopOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';

const { Option } = Select;

export const Agents: React.FC = () => {
  const { agents, startAgent, stopAgent, restartAgent } = useStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const handleAction = async (action: 'start' | 'stop' | 'restart', agentId: string) => {
    try {
      if (action === 'start') await startAgent(agentId);
      if (action === 'stop') await stopAgent(agentId);
      if (action === 'restart') await restartAgent(agentId);
      message.success(`操作成功`);
    } catch (error) {
      message.error(`操作失败`);
    }
  };

  const filteredAgents = agents.filter(agent => {
    const matchText = agent.name.toLowerCase().includes(searchText.toLowerCase()) || 
                      agent.agentId.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || agent.status === statusFilter;
    return matchText && matchStatus;
  });

  const columns = [
    {
      title: 'Agent',
      key: 'agent',
      render: (record: any) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-800">{record.name}</span>
          <span className="text-xs text-slate-500 font-mono">{record.agentId}</span>
        </div>
      )
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (text: string) => <Tag color="blue" className="border-0 bg-blue-50 text-blue-600">{text}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          running: 'success',
          busy: 'processing',
          error: 'error',
          offline: 'default'
        };
        return <Tag color={colors[status] || 'default'}>{status.toUpperCase()}</Tag>;
      }
    },
    {
      title: '任务数',
      dataIndex: 'taskCount',
      key: 'taskCount',
      sorter: (a: any, b: any) => a.taskCount - b.taskCount,
      render: (val: number) => <span className="font-medium">{val}</span>
    },
    {
      title: '响应时间(avg)',
      dataIndex: 'avgResponseTime',
      key: 'avgResponseTime',
      render: (val: number) => <span className="font-mono text-slate-600">{val}s</span>,
      sorter: (a: any, b: any) => a.avgResponseTime - b.avgResponseTime,
    },
    {
      title: '最后活跃',
      dataIndex: 'lastActive',
      key: 'lastActive',
      render: (time: string) => <span className="text-slate-500 text-sm">{formatDistanceToNow(new Date(time), { addSuffix: true, locale: zhCN })}</span>
    },
    {
      title: '操作',
      key: 'action',
      render: (record: any) => (
        <Space size="small">
          <Button 
            type="text" 
            icon={<PlayCircleOutlined className={record.status === 'running' || record.status === 'busy' ? 'text-slate-300' : 'text-emerald-500'} />} 
            disabled={record.status === 'running' || record.status === 'busy'}
            onClick={() => handleAction('start', record.agentId)}
            title="启动"
          />
          <Button 
            type="text" 
            icon={<StopOutlined className={record.status === 'offline' ? 'text-slate-300' : 'text-rose-500'} />} 
            disabled={record.status === 'offline'}
            onClick={() => handleAction('stop', record.agentId)}
            title="停止"
          />
          <Button 
            type="text" 
            icon={<ReloadOutlined className="text-blue-500" />} 
            onClick={() => handleAction('restart', record.agentId)}
            title="重启"
          />
        </Space>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Agent 状态监控</h1>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60 body-no-padding">
        <div className="flex gap-4 p-6 pb-4 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
          <Input 
            placeholder="搜索 Agent ID 或名称..." 
            prefix={<SearchOutlined className="text-slate-400" />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            className="w-64 rounded-lg"
          />
          <Select 
            value={statusFilter} 
            onChange={setStatusFilter}
            className="w-32"
          >
            <Option value="all">全部状态</Option>
            <Option value="running">运行中</Option>
            <Option value="busy">忙碌</Option>
            <Option value="error">错误</Option>
            <Option value="offline">离线</Option>
          </Select>
        </div>

        <Table 
          columns={columns} 
          dataSource={filteredAgents} 
          rowKey="agentId"
          pagination={{ pageSize: 10 }}
          className="border-none"
        />
      </Card>
    </div>
  );
};
