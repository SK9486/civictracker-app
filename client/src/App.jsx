import React, { useState, useEffect } from 'react';
import { Layout, Menu, Card, Form, Input, Button, Table, Tabs, message, Typography, Space } from 'antd';
import { UserOutlined, FileTextOutlined, PlusCircleOutlined, LogoutOutlined } from '@ant-design/icons';
import { api } from './services/api.js';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('civictrack_token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('civictrack_user') || 'null'));
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchComplaints();
    }
  }, [token]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const data = await api.getMyComplaints(token);
      setComplaints(data);
    } catch (err) {
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (values) => {
    try {
      const res = await api.login(values.email, values.password);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('civictrack_token', res.token);
      localStorage.setItem('civictrack_user', JSON.stringify(res.user));
      message.success('Login successful!');
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleRegister = async (values) => {
    try {
      await api.register(values.username, values.email, values.password);
      message.success('Registration successful! Please log in.');
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('civictrack_token');
    localStorage.removeItem('civictrack_user');
    message.info('Logged out successfully');
  };

  const handleCreateComplaint = async (values) => {
    try {
      await api.submitComplaint(token, {
        title: values.title,
        description: values.description,
        category_id: parseInt(values.category_id, 10),
        ward_id: parseInt(values.ward_id, 10),
        locality_id: parseInt(values.locality_id, 10),
        visibility: values.visibility || 'public'
      });
      message.success('Complaint submitted successfully!');
      fetchComplaints();
    } catch (err) {
      message.error(err.message);
    }
  };

  const complaintColumns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Title', dataIndex: 'title', key: 'title' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
    { title: 'Visibility', dataIndex: 'visibility', key: 'visibility' },
    { title: 'Ward', dataIndex: 'ward_name', key: 'ward_name' },
    { title: 'Submitted', dataIndex: 'submission_timestamp', key: 'submission_timestamp', render: (val) => new Date(val).toLocaleString() },
  ];

  if (!token) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Card title="CivicTrack Portal — Login & Register" style={{ width: 420, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <Tabs defaultActiveKey="1" items={[
            {
              key: '1',
              label: 'Login',
              children: (
                <Form layout="vertical" onFinish={handleLogin}>
                  <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                    <Input placeholder="Enter your email" />
                  </Form.Item>
                  <Form.Item name="password" label="Password" rules={[{ required: true }]}>
                    <Input.Password placeholder="Enter password" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" block>Login</Button>
                </Form>
              )
            },
            {
              key: '2',
              label: 'Register',
              children: (
                <Form layout="vertical" onFinish={handleRegister}>
                  <Form.Item name="username" label="Username" rules={[{ required: true }]}>
                    <Input placeholder="Choose username" />
                  </Form.Item>
                  <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                    <Input placeholder="Enter email" />
                  </Form.Item>
                  <Form.Item name="password" label="Password" rules={[{ required: true }]}>
                    <Input.Password placeholder="Choose password" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" block>Register Citizen</Button>
                </Form>
              )
            }
          ]} />
        </Card>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#001529' }}>
        <Title level={4} style={{ color: 'white', margin: 0 }}>CivicTrack · Citizen Accountability Portal</Title>
        <Space>
          <span style={{ color: 'white' }}>Welcome, {user?.username} ({user?.role})</span>
          <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>
        </Space>
      </Header>
      <Content style={{ padding: '24px 50px' }}>
        <Tabs defaultActiveKey="1" items={[
          {
            key: '1',
            label: <span><FileTextOutlined />My Complaints</span>,
            children: (
              <Card title="My Submitted Complaints">
                <Table dataSource={complaints} columns={complaintColumns} rowKey="id" loading={loading} />
              </Card>
            )
          },
          {
            key: '2',
            label: <span><PlusCircleOutlined />Submit Complaint</span>,
            children: (
              <Card title="Report a Public Issue" style={{ maxWidth: 600, margin: '0 auto' }}>
                <Form layout="vertical" onFinish={handleCreateComplaint}>
                  <Form.Item name="title" label="Complaint Title" rules={[{ required: true }]}>
                    <Input placeholder="e.g. Broken streetlight on Main Road" />
                  </Form.Item>
                  <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                    <Input.TextArea rows={4} placeholder="Detailed explanation of the issue" />
                  </Form.Item>
                  <Form.Item name="category_id" label="Category ID (1: Water, 2: Road, 3: Light, 4: Garbage)" rules={[{ required: true }]}>
                    <Input placeholder="1, 2, 3, or 4" />
                  </Form.Item>
                  <Form.Item name="ward_id" label="Ward ID" rules={[{ required: true }]}>
                    <Input placeholder="e.g. 1" />
                  </Form.Item>
                  <Form.Item name="locality_id" label="Locality ID" rules={[{ required: true }]}>
                    <Input placeholder="e.g. 1" />
                  </Form.Item>
                  <Form.Item name="visibility" label="Visibility (public / private)">
                    <Input placeholder="public" defaultValue="public" />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" block>Submit Grievance</Button>
                </Form>
              </Card>
            )
          }
        ]} />
      </Content>
      <Footer style={{ textAlign: 'center' }}>CivicTrack Platform ©2026 — Civitas City Prototype</Footer>
    </Layout>
  );
}
