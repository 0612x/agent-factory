import React, { useEffect } from 'react';
import { Layout as AntLayout, Menu, Badge, Avatar, Dropdown } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  DashboardOutlined, 
  RobotOutlined, 
  ProjectOutlined, 
  MessageOutlined, 
  ControlOutlined,
  BellOutlined,
  UserOutlined,
  TeamOutlined,
  SettingOutlined,
  CommentOutlined
} from '@ant-design/icons';
import { useStore } from '../store';

const { Header, Sider, Content } = AntLayout;

export const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { initWebSocket, fetchAgents, fetchTasks, fetchMessages, fetchAlerts, alerts } = useStore();

  useEffect(() => {
    fetchAgents();
    fetchTasks();
    fetchMessages();
    fetchAlerts();
    initWebSocket();
  }, []);

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/agents', icon: <RobotOutlined />, label: '状态监控' },
    { key: '/tasks', icon: <ProjectOutlined />, label: '任务管理' },
    { key: '/messages', icon: <MessageOutlined />, label: '消息监控' },
    { key: '/chat', icon: <CommentOutlined />, label: '实时对话' },
    { key: '/sessions', icon: <TeamOutlined />, label: '会话管理' },
    { key: '/control', icon: <ControlOutlined />, label: '手动控制' },
    { key: '/alerts', icon: <BellOutlined />, label: '告警中心' },
    { key: '/config', icon: <SettingOutlined />, label: '系统配置' },
  ];

  const unreadAlerts = alerts.filter(a => a.status === 'open').length;

  return (
    <AntLayout className="min-h-screen bg-slate-50">
      <Sider width={240} theme="dark" breakpoint="lg" collapsedWidth="0" className="border-r border-slate-800 shadow-xl z-10">
        <div className="h-16 flex items-center px-6 text-white font-bold text-xl tracking-tight border-b border-slate-800/50 bg-slate-900/50">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center mr-3 shadow-inner shadow-indigo-400/50">
            <RobotOutlined className="text-white text-lg" />
          </div>
          OpenClaw
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="bg-transparent border-none py-4 px-3 gap-1 flex flex-col"
        />
      </Sider>
      <AntLayout>
        <Header className="bg-white/80 backdrop-blur-md px-8 flex items-center justify-between border-b border-slate-200/60 shadow-sm sticky top-0 z-10 h-16">
          <div className="text-lg font-semibold text-slate-800 tracking-tight">
            Agent 监控控制台
          </div>
          <div className="flex items-center gap-6">
            <Badge count={unreadAlerts} size="small" offset={[-2, 2]}>
              <div 
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer hover:bg-slate-200 transition-colors"
                onClick={() => navigate('/alerts')}
              >
                <BellOutlined className="text-lg text-slate-600" />
              </div>
            </Badge>
            <Dropdown menu={{ items: [{ key: '1', label: '退出登录' }] }} placement="bottomRight">
              <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 py-1 px-2 rounded-lg transition-colors">
                <Avatar icon={<UserOutlined />} className="bg-indigo-500 shadow-sm" size="small" />
                <span className="text-slate-700 font-medium text-sm">Admin</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className="p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};
