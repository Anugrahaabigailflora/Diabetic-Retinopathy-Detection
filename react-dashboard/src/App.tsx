import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';

const App: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    return (
        <ConfigProvider
            theme={{
                algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
                token: {
                    colorPrimary: '#1677ff',
                    borderRadius: 8,
                },
            }}
        >
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                        path="/dashboard"
                        element={
                            <DashboardLayout
                                isDarkMode={isDarkMode}
                                onThemeToggle={() => setIsDarkMode(!isDarkMode)}
                            />
                        }
                    >
                        <Route index element={<DashboardOverview />} />
                        <Route path="analytics" element={<div>Analytics Page</div>} />
                        <Route path="reports" element={<div>Reports Page</div>} />
                        <Route path="settings" element={<div>Settings Page</div>} />
                    </Route>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </ConfigProvider>
    );
};

export default App;
