import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Button, Space, Drawer, Avatar, Empty } from 'antd';
import { useStore } from '../store';
import { formatDistanceToNow, format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { MessageOutlined, ClockCircleOutlined, CheckCircleOutlined, StopOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

export const Sessions: React.FC = () => {
  const { sessions, messages, fetchSessions } = useStore();
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSessions();
  }, []);

  const showHistory = (agentId: string) => {
    setSelectedAgentId(agentId);
    setHistoryVisible(true);
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'active': return <Tag icon={<CheckCircleOutlined />} color="success">活跃</Tag>;
      case 'inactive': return <Tag icon={<ClockCircleOutlined />} color="warning">非活跃</Tag>;
      case 'closed': return <Tag icon={<StopOutlined />} color="default">已关闭</Tag>;
      default: return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    {
      title: '会话 Key',
      dataIndex: 'sessionKey',
      key: 'sessionKey',
      render: (text: string) => <span className="font-mono text-xs text-slate-500">{text}</span>
    },
    {
      title: 'Agent',
      dataIndex: 'agentId',
      key: 'agentId',
      render: (text: string) => <span className="font-medium text-slate-800">{text}</span>
    },
    {
      title: '渠道',
      dataIndex: 'channel',
      key: 'channel',
      render: (text: string) => <Tag color="blue">{text}</Tag>
    },
    {
      title: '类型',
      dataIndex: 'chatType',
      key: 'chatType',
      render: (text: string) => <Tag>{text === 'direct' ? '单聊' : '群聊'}</Tag>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: getStatusTag
    },
    {
      title: '消息数',
      dataIndex: 'messageCount',
      key: 'messageCount',
    },
    {
      title: '最后活跃',
      dataIndex: 'lastMessageTime',
      key: 'lastMessageTime',
      render: (time: string) => formatDistanceToNow(new Date(time), { addSuffix: true, locale: zhCN })
    },
    {
      title: '操作',
      key: 'action',
      render: (record: any) => (
        <Space size="small">
          <Button type="link" icon={<MessageOutlined />} onClick={() => showHistory(record.agentId)}>查看历史</Button>
          <Button type="link" onClick={() => navigate('/chat')}>实时对话</Button>
        </Space>
      )
    }
  ];

  const historyMessages = messages
    .filter(m => m.fromAgent === selectedAgentId || m.toAgent === selectedAgentId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">会话管理</h1>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60">
        <Table 
          columns={columns} 
          dataSource={sessions} 
          rowKey="sessionKey"
          pagination={{ pageSize: 10 }}
          className="border border-slate-100 rounded-xl overflow-hidden"
        />
      </Card>

      <Drawer
        title={<span className="font-bold text-slate-800">会话历史 - {selectedAgentId}</span>}
        placement="right"
        width={500}
        onClose={() => setHistoryVisible(false)}
        open={historyVisible}
        className="bg-slate-50"
      >
        <div className="space-y-6">
          {historyMessages.length === 0 ? (
            <Empty description="暂无历史消息" className="mt-20" />
          ) : (
            historyMessages.map((msg) => {
              const isUser = msg.fromAgent === 'user';
              return (
                <div key={msg.messageId} className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar 
                    icon={isUser ? <UserOutlined /> : <RobotOutlined />} 
                    className={`shrink-0 ${isUser ? 'bg-blue-500' : 'bg-indigo-500'}`}
                  />
                  <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs font-medium text-slate-600">
                        {isUser ? '我' : msg.fromAgent}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {format(new Date(msg.timestamp), 'MM-dd HH:mm:ss')}
                      </span>
                    </div>
                    <div className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap ${
                      isUser 
                        ? 'bg-indigo-600 text-white rounded-tr-sm' 
                        : msg.type === 'error'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100 rounded-tl-sm'
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Drawer>
    </div>
  );
};
