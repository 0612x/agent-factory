import React, { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Avatar, Tag, Spin, Empty } from 'antd';
import { useStore } from '../store';
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import { format } from 'date-fns';

const { TextArea } = Input;

export const Chat: React.FC = () => {
  const { agents, messages, sendCommand } = useStore();
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set default active agent
  useEffect(() => {
    if (agents.length > 0 && !activeAgentId) {
      setActiveAgentId(agents[0].agentId);
    }
  }, [agents, activeAgentId]);

  const activeAgent = agents.find(a => a.agentId === activeAgentId);

  const chatMessages = [...messages]
    .filter(m => m.fromAgent === activeAgentId || m.toAgent === activeAgentId || m.toAgent === 'all')
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSend = async () => {
    if (!inputValue.trim() || !activeAgentId) return;
    
    const text = inputValue.trim();
    setInputValue('');
    setSending(true);
    
    try {
      await sendCommand(activeAgentId, text);
    } catch (error) {
      console.error('Failed to send message', error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
      <div className="flex justify-between items-center shrink-0">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">实时对话</h1>
      </div>

      <div className="bg-white shadow-sm rounded-2xl border border-slate-200/60 flex-1 overflow-hidden flex flex-col">
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-slate-100 bg-slate-50/50 flex flex-col h-full shrink-0">
            <div className="p-4 border-b border-slate-100 font-medium text-slate-700">
              选择 Agent
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {agents.map(agent => (
                <div 
                  key={agent.agentId}
                  onClick={() => setActiveAgentId(agent.agentId)}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    activeAgentId === agent.agentId 
                      ? 'bg-indigo-50 border border-indigo-100 shadow-sm' 
                      : 'hover:bg-slate-100 border border-transparent'
                  }`}
                >
                  <div className="relative">
                    <Avatar 
                      icon={<RobotOutlined />} 
                      className={activeAgentId === agent.agentId ? 'bg-indigo-500' : 'bg-slate-400'} 
                    />
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                      agent.status === 'running' ? 'bg-emerald-500' :
                      agent.status === 'busy' ? 'bg-blue-500' :
                      agent.status === 'error' ? 'bg-rose-500' : 'bg-slate-400'
                    }`}></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium truncate ${activeAgentId === agent.agentId ? 'text-indigo-900' : 'text-slate-700'}`}>
                      {agent.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono">
                      {agent.agentId}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col h-full bg-white relative">
            {activeAgent ? (
              <>
                {/* Chat Header */}
                <div className="h-16 border-b border-slate-100 flex items-center px-6 justify-between shrink-0 bg-white/80 backdrop-blur z-10">
                  <div className="flex items-center gap-3">
                    <Avatar icon={<RobotOutlined />} className="bg-indigo-500" />
                    <div>
                      <div className="font-bold text-slate-800">{activeAgent.name}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <span className="font-mono">{activeAgent.agentId}</span>
                        <span>·</span>
                        <span className="text-emerald-600">{activeAgent.role}</span>
                      </div>
                    </div>
                  </div>
                  <Tag color={
                    activeAgent.status === 'running' ? 'success' :
                    activeAgent.status === 'busy' ? 'processing' :
                    activeAgent.status === 'error' ? 'error' : 'default'
                  }>
                    {activeAgent.status.toUpperCase()}
                  </Tag>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                      <Empty description="暂无对话记录" />
                    </div>
                  ) : (
                    chatMessages.map((msg) => {
                      const isUser = msg.fromAgent === 'user';
                      return (
                        <div key={msg.messageId} className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                          <Avatar 
                            icon={isUser ? <UserOutlined /> : <RobotOutlined />} 
                            className={`shrink-0 ${isUser ? 'bg-blue-500' : 'bg-indigo-500'}`}
                          />
                          <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[75%]`}>
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-sm font-medium text-slate-700">
                                {isUser ? '我' : activeAgent.name}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">
                                {format(new Date(msg.timestamp), 'HH:mm:ss')}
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
                            {msg.type === 'command' && !isUser && (
                              <div className="mt-1 text-xs text-slate-400">
                                正在执行指令...
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-slate-100 shrink-0">
                  <div className="flex gap-3 items-end">
                    <TextArea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={`发送指令给 ${activeAgent.name}... (Enter 发送，Shift+Enter 换行)`}
                      autoSize={{ minRows: 1, maxRows: 4 }}
                      className="rounded-xl bg-slate-50 border-slate-200 focus:bg-white text-sm py-3"
                    />
                    <Button 
                      type="primary" 
                      icon={<SendOutlined />} 
                      onClick={handleSend}
                      loading={sending}
                      disabled={!inputValue.trim()}
                      className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 border-none shadow-md shadow-indigo-200"
                    >
                      发送
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                请在左侧选择一个 Agent 开始对话
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
