import React, { useState } from 'react';
import { Card, Table, Tag, Modal, Button } from 'antd';
import { useStore } from '../store';
import { format } from 'date-fns';
import { EyeOutlined, CheckCircleOutlined, SyncOutlined, CloseCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';

export const Tasks: React.FC = () => {
  const { tasks } = useStore();
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const showTaskDetails = (task: any) => {
    setSelectedTask(task);
    setIsModalVisible(true);
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'completed': return <Tag icon={<CheckCircleOutlined />} color="success">已完成</Tag>;
      case 'in_progress': return <Tag icon={<SyncOutlined spin />} color="processing">进行中</Tag>;
      case 'failed': return <Tag icon={<CloseCircleOutlined />} color="error">失败</Tag>;
      case 'pending': return <Tag icon={<ClockCircleOutlined />} color="default">等待中</Tag>;
      case 'cancelled': return <Tag color="warning">已取消</Tag>;
      default: return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    { title: '任务 ID', dataIndex: 'taskId', key: 'taskId', render: (text: string) => <span className="font-mono text-xs text-slate-500">{text}</span> },
    { title: '描述', dataIndex: 'description', key: 'description', render: (text: string) => <span className="font-medium text-slate-800">{text}</span> },
    { title: '状态', dataIndex: 'status', key: 'status', render: getStatusTag },
    { title: '发起人', dataIndex: 'initiator', key: 'initiator' },
    { 
      title: '开始时间', 
      dataIndex: 'startTime', 
      key: 'startTime',
      render: (time: string) => <span className="text-slate-500">{format(new Date(time), 'yyyy-MM-dd HH:mm:ss')}</span>
    },
    {
      title: '操作',
      key: 'action',
      render: (record: any) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => showTaskDetails(record)}>
          详情
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">任务管理</h1>
      </div>

      <Card className="shadow-sm rounded-2xl border-slate-200/60 body-no-padding">
        <Table 
          columns={columns} 
          dataSource={tasks} 
          rowKey="taskId"
          pagination={{ pageSize: 10 }}
          className="border-t border-slate-100"
        />
      </Card>

      <Modal
        title={<span className="font-bold text-lg text-slate-800">任务详情 - {selectedTask?.description}</span>}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={800}
        className="rounded-2xl"
      >
        {selectedTask && (
          <div className="space-y-6 mt-4">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
              <div><span className="text-slate-500">任务 ID:</span> <span className="font-mono text-xs ml-2 text-slate-700">{selectedTask.taskId}</span></div>
              <div><span className="text-slate-500">状态:</span> <span className="ml-2">{getStatusTag(selectedTask.status)}</span></div>
              <div><span className="text-slate-500">发起人:</span> <span className="ml-2 text-slate-700">{selectedTask.initiator}</span></div>
              <div><span className="text-slate-500">开始时间:</span> <span className="ml-2 text-slate-700">{format(new Date(selectedTask.startTime), 'yyyy-MM-dd HH:mm:ss')}</span></div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-slate-800 mb-4 border-b border-slate-100 pb-2">执行流水线</h3>
              {selectedTask.steps && selectedTask.steps.length > 0 ? (
                <div className="space-y-4 pl-2">
                  {selectedTask.steps.map((step: any, index: number) => {
                    const isCompleted = step.status === 'completed';
                    const isInProgress = step.status === 'in_progress';
                    const isFailed = step.status === 'failed';
                    
                    return (
                      <div key={step.stepId} className="relative pl-8 pb-4 border-l-2 border-slate-200 last:border-0 last:pb-0">
                        <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 bg-white ${
                          isCompleted ? 'border-emerald-500 bg-emerald-500' : 
                          isInProgress ? 'border-blue-500' : 
                          isFailed ? 'border-rose-500 bg-rose-500' : 'border-slate-300'
                        }`}></div>
                        
                        <div className="-mt-1.5">
                          <div className="flex items-center gap-3">
                            <span className={`font-medium ${isCompleted ? 'text-slate-800' : isInProgress ? 'text-blue-600' : isFailed ? 'text-rose-600' : 'text-slate-500'}`}>
                              {step.stepName}
                            </span>
                            {isCompleted && <Tag color="success" className="m-0 border-0 bg-emerald-50 text-emerald-600">已完成</Tag>}
                            {isInProgress && <Tag color="processing" className="m-0 border-0 bg-blue-50 text-blue-600"><SyncOutlined spin /> 进行中</Tag>}
                            {isFailed && <Tag color="error" className="m-0 border-0 bg-rose-50 text-rose-600">失败</Tag>}
                          </div>
                          
                          <div className="mt-2 bg-white border border-slate-100 rounded-lg p-3 shadow-sm">
                            <div className="flex items-center gap-2 text-sm mb-2">
                              <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{step.fromAgent}</span>
                              <span className="text-slate-400">→</span>
                              <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{step.toAgent}</span>
                            </div>
                            <div className="flex gap-4 text-xs text-slate-500">
                              {step.startTime && <div>开始: {format(new Date(step.startTime), 'HH:mm:ss')}</div>}
                              {step.duration && <div>耗时: {step.duration}s</div>}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-slate-400 italic text-center py-8 bg-slate-50 rounded-xl border border-slate-100 border-dashed">暂无步骤信息</div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
