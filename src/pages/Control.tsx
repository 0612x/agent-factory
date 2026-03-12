import React, { useState } from 'react';
import { Card, Input, Select, Button, message, Typography, Divider } from 'antd';
import { useStore } from '../store';
import { SendOutlined, CodeOutlined, SyncOutlined, ThunderboltOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

export const Control: React.FC = () => {
  const { agents, sendCommand } = useStore();
  const [selectedAgent, setSelectedAgent] = useState<string | undefined>(undefined);
  const [command, setCommand] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!selectedAgent) {
      message.warning('请选择目标 Agent');
      return;
    }
    if (!command.trim()) {
      message.warning('请输入指令内容');
      return;
    }

    setLoading(true);
    try {
      await sendCommand(selectedAgent, command);
      message.success('指令发送成功');
      setCommand('');
    } catch (error) {
      message.error('指令发送失败');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCommand = (cmd: string) => {
    setCommand(cmd);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">手动控制</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm rounded-2xl border-slate-200/60" title={<span className="font-bold text-slate-800 flex items-center gap-2"><CodeOutlined /> 发送指令</span>}>
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-slate-600 font-medium">目标 Agent</div>
                <Select
                  showSearch
                  placeholder="选择要发送指令的 Agent"
                  optionFilterProp="children"
                  onChange={setSelectedAgent}
                  value={selectedAgent}
                  className="w-full rounded-lg"
                  size="large"
                >
                  {agents.map(agent => (
                    <Option key={agent.agentId} value={agent.agentId}>
                      {agent.name} <span className="text-slate-400 text-xs ml-2 font-mono">({agent.agentId})</span> - {agent.status === 'running' ? '🟢' : agent.status === 'busy' ? '🟡' : '🔴'}
                    </Option>
                  ))}
                </Select>
              </div>

              <div>
                <div className="mb-2 text-slate-600 font-medium">指令内容</div>
                <TextArea
                  rows={6}
                  placeholder="输入要发送的指令或问题..."
                  value={command}
                  onChange={e => setCommand(e.target.value)}
                  className="rounded-lg font-mono text-sm bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button onClick={() => setCommand('')} className="rounded-lg">清除</Button>
                <Button 
                  type="primary" 
                  icon={<SendOutlined />} 
                  onClick={handleSend} 
                  loading={loading}
                  size="large"
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-700 border-none shadow-md shadow-indigo-200"
                >
                  发送指令
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-sm rounded-2xl border-slate-200/60" title={<span className="font-bold text-slate-800 flex items-center gap-2"><ThunderboltOutlined className="text-amber-500" /> 快捷指令</span>}>
            <div className="flex flex-col gap-3">
              <Button 
                icon={<CodeOutlined />} 
                onClick={() => handleQuickCommand('ping')}
                className="text-left justify-start rounded-xl border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-all h-auto py-3"
              >
                ping (测试连接)
              </Button>
              <Button 
                icon={<SyncOutlined />} 
                onClick={() => handleQuickCommand('status')}
                className="text-left justify-start rounded-xl border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-all h-auto py-3"
              >
                status (获取详细状态)
              </Button>
              <Button 
                icon={<CodeOutlined />} 
                onClick={() => handleQuickCommand('配置快照')}
                className="text-left justify-start rounded-xl border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-all h-auto py-3"
              >
                获取配置快照
              </Button>
              <Button 
                icon={<CodeOutlined />} 
                onClick={() => handleQuickCommand('导出状态')}
                className="text-left justify-start rounded-xl border-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-all h-auto py-3"
              >
                导出当前状态
              </Button>
            </div>
            <Divider className="my-6 border-slate-100" />
            <div className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p className="font-medium text-slate-700 mb-2">提示：</p>
              <ul className="list-disc pl-4 space-y-1.5 marker:text-slate-300">
                <li>发送指令后，可以在"消息监控"页面查看 Agent 的响应。</li>
                <li>某些指令可能需要较长时间处理。</li>
                <li>请确保目标 Agent 处于运行中状态。</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
