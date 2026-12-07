import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'antd/dist/reset.css';
import './index.css'
import { RouterProvider } from 'react-router-dom'
import { router } from './router.jsx'
import { ConfigProvider } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Agentation } from 'agentation';

const queryClient = new QueryClient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={{
        token: {
          colorPrimary: '#f65f42',
          colorLink: '#f65f42',
          fontFamily: "'Allo', -apple-system, BlinkMacSystemFont, sans-serif",
        }
      }}>
        <RouterProvider router={router} />
        {import.meta.env.DEV && <Agentation />}
      </ConfigProvider>
    </QueryClientProvider> 

  </StrictMode>,
)

 