import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorBgBase: '#0f1419',
          colorBgContainer: '#1f2937',
          colorBorder: '#374151',
          colorText: '#f3f4f6',
          colorTextSecondary: '#9ca3af',
          colorTextTertiary: '#6b7280',
          colorPrimary: '#3b82f6',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          colorError: '#ef4444',
          colorInfo: '#06b6d4',
        }
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>,
)
