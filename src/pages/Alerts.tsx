import React, { useEffect } from 'react';
import { Card, Table, Tag, Button, Space, message } from 'antd';
import { useStore } from '../store';
import { formatDistanceToNow, format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { CheckOutlined, CloseOutlined, ExclamationCircleOutlined, InfoCircleOutlined, WarningOutlined } from '@ant-design/icons';

export const Alerts: React.FC = () => {
  const { alerts, fetchAlerts, acknowledgeAlert, resolveAlert } = useStore();

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleAction = async (action: 'ack' | 'resolve', alertId: string) => {
    try {
      if (action === 'ack') await acknowledgeAlert(alertId);
      if (action === 'resolve') await resolveAlert(alertId);
      message.success('操作成功');
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getSeverityTag = (severity: string) => {
    switch (severity) {
      case 'critical': return <Tag icon={<CloseOutlined />} color="error">严重</Tag>;
      case 'warning': return <Tag icon={<WarningOutlined />} color="warning">警告</Tag>;
      case 'info': return <Tag icon={<InfoCircleOutlined />} color="processing">信息</Tag>;
      default: return <Tag>{severity}</Tag>;
    }
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'open': return <Tag color="error">未处理</Tag>;
      case 'acknowledged': return <Tag color="processing">已确认</Tag>;
      case 'resolved': return <Tag color="success">已解决</Tag>;
      case 'muted': return <Tag color="default">已静音</Tag>;
      default: return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    {
      title: '告警 ID',
      dataIndex: 'alertId',
      key: 'alertId',
      render: (text: string) => <span className="font-mono text-xs text-slate-500">{text}</span>
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      render: getSeverityTag
    },
    {
      title: '目标',
      dataIndex: 'target',
      key: 'target',
      render: (target: any) => <Tag color="blue">{target.type}: {target.id}</Tag>
    },
    {
      title: '告警内容',
      dataIndex: ['details', 'message'],
      key: 'message',
      render: (text: string) => <span className="font-medium text-slate-800">{text}</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: getStatusTag
    },
    {
      title: '触发时间',
      dataIndex: 'triggerTime',
      key: 'triggerTime',
      render: (time: string) => formatDistanceToNow(new Date(time), { addSuffix: true, locale: zhCN })
    },
    {
      title: '操作',
      key: 'action',
      render: (record: any) => (
        <Space size="small">
          <Button 
            type="link" 
            icon={<CheckOutlined />} 
            disabled={record.status !== 'open'}
            onClick={() => handleAction('ack', record.alertId)}
          >
            确认
          </Button>
          <Button 
            type="link" 
            className="text-emerald-600"
            icon={<CheckOutlined />} 
            disabled={record.status === 'resolved'}
            onClick={() => handleAction('resolve', record.alertId)}
          >
            解决
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">告警中心</h1>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60">
        <Table 
          columns={columns} 
          dataSource={alerts} 
          rowKey="alertId"
          pagination={{ pageSize: 10 }}
          className="border border-slate-100 rounded-xl overflow-hidden"
        />
      </Card>
    </div>
  );
};
