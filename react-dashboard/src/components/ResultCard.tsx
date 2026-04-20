import React from 'react';
import { Card, Row, Col, Typography, Progress, Tag, Space, Divider } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

interface PredictionResult {
    status: string;
    class_idx: number;
    label: string;
    confidence: number;
    color: string;
    description: string;
    image_url: string;
    heatmap_url: string;
    all_probs: number[];
}

interface ResultCardProps {
    result: PredictionResult | null;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
    if (!result) return null;

    return (
        <Card title="Analysis Results" bordered={false} hoverable style={{ marginTop: 16 }}>
            <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                    <Space direction="vertical" style={{ width: '100%' }}>
                        <div>
                            <Text type="secondary">Diagnosis</Text>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Title level={3} style={{ margin: 0 }}>{result.label}</Title>
                                <Tag color={result.color} style={{ fontSize: '14px', padding: '4px 12px' }}>
                                    {result.class_idx === 0 ? 'Normal' : 'Abnormal'}
                                </Tag>
                            </div>
                        </div>

                        <Divider style={{ margin: '12px 0' }} />

                        <div>
                            <Text type="secondary">Confidence Level</Text>
                            <div style={{ marginTop: 8 }}>
                                <Progress 
                                    percent={result.confidence} 
                                    status="active" 
                                    strokeColor={result.color}
                                />
                            </div>
                        </div>

                        <div style={{ marginTop: 16 }}>
                            <Paragraph italic type="secondary">
                                <InfoCircleOutlined style={{ marginRight: 8 }} />
                                {result.description}
                            </Paragraph>
                        </div>
                    </Space>
                </Col>

                <Col xs={24} md={12}>
                    <Row gutter={[8, 8]}>
                        <Col span={12}>
                            <Text strong block style={{ textAlign: 'center', marginBottom: 8 }}>Original Image</Text>
                            <img 
                                src={result.image_url} 
                                alt="Original" 
                                style={{ width: '100%', borderRadius: 8, border: '1px solid #f0f0f0' }} 
                            />
                        </Col>
                        <Col span={12}>
                            <Text strong block style={{ textAlign: 'center', marginBottom: 8 }}>Grad-CAM Heatmap</Text>
                            <img 
                                src={result.heatmap_url} 
                                alt="Grad-CAM" 
                                style={{ width: '100%', borderRadius: 8, border: '1px solid #f0f0f0' }} 
                            />
                        </Col>
                    </Row>
                </Col>
            </Row>
        </Card>
    );
};

export default ResultCard;
