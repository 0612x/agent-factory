import React, { useState, useMemo } from 'react';
import { Card, Table, Tag, Input, Select, DatePicker, Button, Tabs } from 'antd';
import { useStore } from '../store';
import { format } from 'date-fns';
import { SearchOutlined, DownloadOutlined } from '@ant-design/icons';
import CytoscapeComponent from 'react-cytoscapejs';

const { Option } = Select;
const { RangePicker } = DatePicker;

export const Messages: React.FC = () => {
  const { messages, agents } = useStore();
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredMessages = messages.filter(msg => {
    const matchText = msg.content.toLowerCase().includes(searchText.toLowerCase()) || 
                      msg.fromAgent.toLowerCase().includes(searchText.toLowerCase()) ||
                      msg.toAgent.toLowerCase().includes(searchText.toLowerCase());
    const matchType = typeFilter === 'all' || msg.type === typeFilter;
    return matchText && matchType;
  });

  const getTypeTag = (type: string) => {
    switch (type) {
      case 'command': return <Tag color="blue">指令</Tag>;
      case 'response': return <Tag color="green">响应</Tag>;
      case 'error': return <Tag color="red">错误</Tag>;
      default: return <Tag>{type}</Tag>;
    }
  };

  const cyElements = useMemo(() => {
    const nodes: any[] = [];
    const edges: any[] = [];
    const nodeSet = new Set<string>();

    // Add agent nodes
    agents.forEach(agent => {
      nodes.push({
        data: { id: agent.agentId, label: agent.name },
        classes: agent.status
      });
      nodeSet.add(agent.agentId);
    });

    // Add user node if messages exist from user
    if (messages.some(m => m.fromAgent === 'user' || m.toAgent === 'user')) {
      if (!nodeSet.has('user')) {
        nodes.push({ data: { id: 'user', label: '用户' }, classes: 'user' });
        nodeSet.add('user');
      }
    }

    // Add edges based on messages
    const edgeMap = new Map<string, number>();
    messages.forEach(msg => {
      const edgeId = `${msg.fromAgent}-${msg.toAgent}`;
      edgeMap.set(edgeId, (edgeMap.get(edgeId) || 0) + 1);
    });

    edgeMap.forEach((count, id) => {
      const [source, target] = id.split('-');
      if (nodeSet.has(source) && nodeSet.has(target)) {
        edges.push({
          data: { id, source, target, label: `${count} 条消息` }
        });
      }
    });

    return [...nodes, ...edges];
  }, [messages, agents]);

  const cyStylesheet = [
    {
      selector: 'node',
      style: {
        'label': 'data(label)',
        'text-valign': 'center',
        'text-halign': 'center',
        'background-color': '#3b82f6',
        'color': '#fff',
        'font-size': '12px',
        'width': '60px',
        'height': '60px',
        'text-outline-width': 1,
        'text-outline-color': '#3b82f6',
      }
    },
    {
      selector: 'node.running',
      style: { 'background-color': '#10b981', 'text-outline-color': '#10b981' }
    },
    {
      selector: 'node.busy',
      style: { 'background-color': '#3b82f6', 'text-outline-color': '#3b82f6' }
    },
    {
      selector: 'node.error',
      style: { 'background-color': '#f43f5e', 'text-outline-color': '#f43f5e' }
    },
    {
      selector: 'node.offline',
      style: { 'background-color': '#94a3b8', 'text-outline-color': '#94a3b8', 'color': '#666' }
    },
    {
      selector: 'node.user',
      style: { 'background-color': '#8b5cf6', 'text-outline-color': '#8b5cf6', 'shape': 'diamond' }
    },
    {
      selector: 'edge',
      style: {
        'width': 2,
        'line-color': '#cbd5e1',
        'target-arrow-color': '#cbd5e1',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier',
        'label': 'data(label)',
        'font-size': '10px',
        'text-rotation': 'autorotate',
        'text-margin-y': -10,
        'color': '#64748b'
      }
    }
  ];

  const columns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (time: string) => <span className="text-slate-500 font-mono text-xs">{format(new Date(time), 'HH:mm:ss.SSS')}</span>,
      width: 150,
    },
    {
      title: '发送方',
      dataIndex: 'fromAgent',
      key: 'fromAgent',
      render: (text: string) => <Tag color="blue" className="font-mono text-xs border-0 bg-blue-50 text-blue-600">{text}</Tag>,
      width: 150,
    },
    {
      title: '接收方',
      dataIndex: 'toAgent',
      key: 'toAgent',
      render: (text: string) => <Tag color="purple" className="font-mono text-xs border-0 bg-purple-50 text-purple-600">{text}</Tag>,
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: getTypeTag,
      width: 100,
    },
    {
      title: '消息内容',
      dataIndex: 'content',
      key: 'content',
      render: (text: string) => <div className="text-slate-700 max-w-2xl truncate" title={text}>{text}</div>
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">消息监控</h1>
        <Button icon={<DownloadOutlined />} type="default" className="rounded-lg">导出记录</Button>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60 body-no-padding">
        <Tabs 
          defaultActiveKey="1" 
          className="px-6 pt-4"
          items={[
            {
              key: '1',
              label: '实时消息流',
              children: (
                <div className="pb-6">
                  <div className="flex gap-4 mb-6 flex-wrap">
                    <Input 
                      placeholder="搜索内容或 Agent..." 
                      prefix={<SearchOutlined className="text-slate-400" />}
                      value={searchText}
                      onChange={e => setSearchText(e.target.value)}
                      className="w-64 rounded-lg"
                    />
                    <Select 
                      value={typeFilter} 
                      onChange={setTypeFilter}
                      className="w-32"
                    >
                      <Option value="all">全部类型</Option>
                      <Option value="command">指令</Option>
                      <Option value="response">响应</Option>
                      <Option value="error">错误</Option>
                    </Select>
                    <RangePicker className="rounded-lg" />
                  </div>

                  <Table 
                    columns={columns} 
                    dataSource={filteredMessages} 
                    rowKey="messageId"
                    pagination={{ pageSize: 15 }}
                    size="small"
                    className="border border-slate-100 rounded-xl overflow-hidden"
                  />
                </div>
              )
            },
            {
              key: '2',
              label: '消息拓扑图',
              children: (
                <div className="h-[600px] bg-slate-50/50 rounded-xl border border-slate-100 mb-6 relative overflow-hidden">
                  <CytoscapeComponent 
                    elements={cyElements} 
                    stylesheet={cyStylesheet as any}
                    style={{ width: '100%', height: '100%' }} 
                    layout={{ name: 'circle', padding: 50 }}
                  />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur p-3 rounded-lg shadow-sm border border-slate-200/60 text-xs space-y-2">
                    <div className="font-semibold text-slate-700 mb-2 border-b border-slate-100 pb-1">图例</div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm border border-white"></div><span className="text-slate-600">运行中</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm border border-white"></div><span className="text-slate-600">忙碌</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm border border-white"></div><span className="text-slate-600">错误</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-slate-400 shadow-sm border border-white"></div><span className="text-slate-600">离线</span></div>
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rotate-45 bg-purple-500 shadow-sm border border-white"></div><span className="text-slate-600">用户</span></div>
                  </div>
                </div>
              )
            }
          ]}
        />
      </Card>
    </div>
  );
};
