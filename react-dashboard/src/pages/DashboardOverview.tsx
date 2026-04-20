import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Space, Skeleton, Typography } from 'antd';
import {
    ArrowUpOutlined,
    ArrowDownOutlined,
    UserOutlined,
    DollarOutlined,
    ShoppingCartOutlined,
    LineChartOutlined
} from '@ant-design/icons';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Legend
} from 'recharts';
import UploadCard from '../components/UploadCard';
import ResultCard from '../components/ResultCard';
import HistoryTable from '../components/HistoryTable';

const { Title } = Typography;

const data = [
    { name: 'Jan', revenue: 4000, users: 2400 },
    { name: 'Feb', revenue: 3000, users: 1398 },
    { name: 'Mar', revenue: 2000, users: 9800 },
    { name: 'Apr', revenue: 2780, users: 3908 },
    { name: 'May', revenue: 1890, users: 4800 },
    { name: 'Jun', revenue: 2390, users: 3800 },
    { name: 'Jul', revenue: 3490, users: 4300 },
];

const columns = [
    {
        title: 'Customer',
        dataIndex: 'customer',
        key: 'customer',
        render: (text: string) => <a>{text}</a>,
    },
    {
        title: 'Amount',
        dataIndex: 'amount',
        key: 'amount',
    },
    {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => {
            let color = status === 'Completed' ? 'green' : 'geekblue';
            if (status === 'Refunded') color = 'volcano';
            return <Tag color={color}>{status.toUpperCase()}</Tag>;
        },
    },
    {
        title: 'Date',
        dataIndex: 'date',
        key: 'date',
    },
];

const tableData = [
    {
        key: '1',
        customer: 'John Brown',
        amount: '$120.00',
        status: 'Completed',
        date: '2023-11-23',
    },
    {
        key: '2',
        customer: 'Jim Green',
        amount: '$45.00',
        status: 'Pending',
        date: '2023-11-22',
    },
    {
        key: '3',
        customer: 'Joe Black',
        amount: '$600.00',
        status: 'Completed',
        date: '2023-11-21',
    },
    {
        key: '4',
        customer: 'Jim Red',
        amount: '$15.00',
        status: 'Refunded',
        date: '2023-11-20',
    },
];

const DashboardOverview: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [currentResult, setCurrentResult] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);

    const handleAnalysisSuccess = (data: any) => {
        const resultWithMeta = {
            ...data,
            key: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
        };
        setCurrentResult(resultWithMeta);
        setHistory(prev => [resultWithMeta, ...prev]);
    };

    // Calculate stats from history
    const totalScans = history.length;
    const abnormalScans = history.filter(h => h.class_idx > 0).length;
    const abnormalRate = totalScans > 0 ? (abnormalScans / totalScans * 100).toFixed(1) : "0";

    const classCounts = [
        { name: 'No DR', count: history.filter(h => h.class_idx === 0).length },
        { name: 'Mild', count: history.filter(h => h.class_idx === 1).length },
        { name: 'Moderate', count: history.filter(h => h.class_idx === 2).length },
        { name: 'Severe', count: history.filter(h => h.class_idx === 3).length },
        { name: 'Proliferative', count: history.filter(h => h.class_idx === 4).length },
    ];

    return (
        <div>
            <Title level={2} style={{ marginBottom: 24 }}>Dashboard Overview</Title>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Total Scans"
                            value={totalScans}
                            prefix={<LineChartOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Abnormal Detections"
                            value={abnormalScans}
                            valueStyle={{ color: abnormalScans > 0 ? '#cf1322' : '#3f8600' }}
                            prefix={<ShoppingCartOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Abnormal Rate"
                            value={abnormalRate}
                            suffix="%"
                            valueStyle={{ color: '#1677ff' }}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="System Status"
                            value="Active"
                            valueStyle={{ color: '#3f8600' }}
                            prefix={<LineChartOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} lg={12}>
                    <UploadCard 
                        onSuccess={handleAnalysisSuccess} 
                        setLoading={setLoading}
                    />
                    <ResultCard result={currentResult} />
                </Col>
                <Col xs={24} lg={12}>
                    <Card title="Diagnosis Distribution" bordered={false} style={{ marginBottom: 16 }}>
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={classCounts}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#1677ff" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                    <HistoryTable 
                        data={history} 
                        onRowClick={(record) => setCurrentResult(record)} 
                    />
                </Col>
            </Row>

        </div>
    );
};

export default DashboardOverview;
