import React from 'react';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { message, Upload, Card, Typography } from 'antd';

const { Dragger } = Upload;
const { Text } = Typography;

interface UploadCardProps {
    onSuccess: (data: any) => void;
    setLoading: (loading: boolean) => void;
}

const UploadCard: React.FC<UploadCardProps> = ({ onSuccess, setLoading }) => {
    const props: UploadProps = {
        name: 'file',
        multiple: false,
        action: 'http://127.0.0.1:5000/predict',
        headers: {
            'Accept': 'application/json',
        },
        onChange(info) {
            const { status } = info.file;
            if (status === 'uploading') {
                setLoading(true);
            }
            if (status === 'done') {
                setLoading(false);
                message.success(`${info.file.name} file uploaded and analyzed successfully.`);
                onSuccess(info.file.response);
            } else if (status === 'error') {
                setLoading(false);
                message.error(`${info.file.name} file upload failed.`);
            }
        },
        onDrop(e) {
            console.log('Dropped files', e.dataTransfer.files);
        },
    };

    return (
        <Card title="Upload Retinal Image" bordered={false} hoverable>
            <Dragger {...props}>
                <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                </p>
                <p className="ant-upload-text">Click or drag file to this area to upload</p>
                <p className="ant-upload-hint">
                    Support for a single image upload. Only .jpg, .png files are accepted (Max 5MB).
                </p>
            </Dragger>
        </Card>
    );
};

export default UploadCard;
