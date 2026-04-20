import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, message, ConfigProvider, theme } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

const LoginPage: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onFinish = (values: any) => {
        setLoading(true);

        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            if (values.email === 'admin@example.com' && values.password === 'admin123') {
                message.success('Login Successful!');
                navigate('/dashboard');
            } else {
                message.error('Invalid credentials! Try admin@example.com / admin123');
            }
        }, 1500);
    };

    return (
        <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
            <div className="dark-login-wrapper">
                <div className="glass-login-card">
                    <div className="login-logo-icon">🔐</div>
                    <h2 className="login-title">Welcome Back</h2>
                    <p className="login-subtitle">Enter your credentials to access the clinical dashboard</p>

                    <Form
                        name="login_form"
                        initialValues={{ remember: true }}
                        onFinish={onFinish}
                        layout="vertical"
                        size="large"
                    >
                        <Form.Item
                            name="email"
                            rules={[
                                { required: true, message: 'Please input your Email!' },
                                { type: 'email', message: 'The input is not valid E-mail!' }
                            ]}
                        >
                            <Input prefix={<UserOutlined />} placeholder="admin@example.com" />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[{ required: true, message: 'Please input your Password!' }]}
                        >
                            <Input.Password prefix={<LockOutlined />} placeholder="••••••••" />
                        </Form.Item>

                        <Form.Item>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Form.Item name="remember" valuePropName="checked" noStyle>
                                    <Checkbox>Remember me</Checkbox>
                                </Form.Item>
                                <a href="#" className="login-link">Forgot password?</a>
                            </div>
                        </Form.Item>

                        <Form.Item style={{ marginBottom: 0 }}>
                            <Button type="primary" htmlType="submit" loading={loading} block style={{ height: 48, borderRadius: 8 }}>
                                <span>🧬 Access Dashboard</span>
                            </Button>
                        </Form.Item>
                    </Form>

                    <div style={{ marginTop: 24, fontSize: '0.85rem', color: '#8892a4' }}>
                        Don't have an account? <a href="#" className="login-link" style={{ fontWeight: 600 }}>Sign up now</a>
                    </div>
                </div>
            </div>
        </ConfigProvider>
    );
};

export default LoginPage;
