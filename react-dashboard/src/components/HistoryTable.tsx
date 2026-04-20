import React from 'react';
import { Table, Tag, Typography, Card } from 'antd';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;

interface PredictionResult {
    id: string;
    timestamp: string;
    label: string;
    confidence: number;
    color: string;
}

interface HistoryTableProps {
    data: PredictionResult[];
    onRowClick: (result: any) => void;
}

const HistoryTable: React.FC<HistoryTableProps> = ({ data, onRowClick }) => {
    const columns: ColumnsType<PredictionResult> = [
        {
            title: 'Time',
            dataIndex: 'timestamp',
            key: 'timestamp',
        },
        {
            title: 'Diagnosis',
            dataIndex: 'label',
            key: 'label',
            render: (text, record) => (
                <Tag color={record.color}>{text.toUpperCase()}</Tag>
            ),
        },
        {
            title: 'Confidence',
            dataIndex: 'confidence',
            key: 'confidence',
            render: (value) => <Text strong>{value}%</Text>,
        },
    ];

    return (
        <Card title="Analysis History" bordered={false} hoverable>
            <Table 
                columns={columns} 
                dataSource={data} 
                pagination={{ pageSize: 5 }}
                onRow={(record) => ({
                    onClick: () => onRowClick(record),
                    style: { cursor: 'pointer' }
                })}
            />
        </Card>
    );
};

export default HistoryTable;
