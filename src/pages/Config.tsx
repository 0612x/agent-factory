import React, { useEffect } from 'react';
import { Card, Tabs, Table, Tag, Descriptions, Button } from 'antd';
import { useStore } from '../store';
import { format } from 'date-fns';
import { FolderOutlined, FileTextOutlined, SettingOutlined, RobotOutlined, FolderOpenOutlined } from '@ant-design/icons';

export const Config: React.FC = () => {
  const { config, workspaceFiles, fetchConfig, fetchWorkspace } = useStore();

  useEffect(() => {
    fetchConfig();
    fetchWorkspace();
  }, []);

  const fileColumns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: any) => (
        <div className="flex items-center gap-2">
          {record.type === 'directory' ? <FolderOutlined className="text-blue-500" /> : <FileTextOutlined className="text-slate-500" />}
          <span className="font-medium text-slate-800">{text}</span>
        </div>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (text: string) => <Tag color={text === 'directory' ? 'blue' : 'default'}>{text}</Tag>
    },
    {
      title: '大小',
      dataIndex: 'size',
      key: 'size',
      render: (size: number | null) => size ? `${(size / 1024).toFixed(2)} KB` : '-'
    },
    {
      title: '修改时间',
      dataIndex: 'modifiedTime',
      key: 'modifiedTime',
      render: (time: string) => format(new Date(time), 'yyyy-MM-dd HH:mm:ss')
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">系统配置</h1>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60 body-no-padding">
        <Tabs 
          defaultActiveKey="1" 
          className="px-6 pt-4"
          items={[
            {
              key: '1',
              label: <span><SettingOutlined /> 系统设置</span>,
              children: (
                <div className="pb-6">
                  {config && (
                    <Descriptions bordered column={1} size="middle" className="rounded-xl overflow-hidden border border-slate-100">
                      <Descriptions.Item label="Gateway 端口">{config.gateway.port}</Descriptions.Item>
                      <Descriptions.Item label="Gateway 认证">{config.gateway.auth.enabled ? '已启用' : '未启用'}</Descriptions.Item>
                      <Descriptions.Item label="工作区路径"><span className="font-mono text-sm text-slate-600">{config.workspace}</span></Descriptions.Item>
                    </Descriptions>
                  )}
                </div>
              )
            },
            {
              key: '2',
              label: <span><RobotOutlined /> Agent 配置</span>,
              children: (
                <div className="pb-6">
                  {config && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(config.agents).map(([id, agent]: [string, any]) => (
                        <Card key={id} size="small" className="border-slate-200 shadow-sm rounded-xl">
                          <div className="font-bold text-slate-800 mb-1">{agent.name}</div>
                          <div className="text-xs text-slate-500 font-mono mb-3">{id}</div>
                          <div className="text-sm">
                            <span className="text-slate-500">模型: </span>
                            <Tag color="purple" className="font-mono text-xs">{agent.model}</Tag>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )
            },
            {
              key: '3',
              label: <span><FolderOpenOutlined /> 工作区文件</span>,
              children: (
                <div className="pb-6 space-y-4">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center gap-2">
                    <FolderOpenOutlined className="text-slate-400" />
                    <span className="font-mono text-sm text-slate-600">{config?.workspace || '/'}</span>
                  </div>
                  <Table 
                    columns={fileColumns} 
                    dataSource={workspaceFiles} 
                    rowKey="name"
                    pagination={false}
                    className="border border-slate-100 rounded-xl overflow-hidden"
                  />
                </div>
              )
            }
          ]}
        />
      </Card>
    </div>
  );
};
