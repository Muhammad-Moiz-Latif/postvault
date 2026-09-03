import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router';
import { router } from '../src/routes';
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/authContext';
import { Toaster } from 'sonner';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <Toaster
        position="top-center"
        expand={false}
        duration={1500}
        gap={12}
        visibleToasts={5}
        offset="15px"
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            letterSpacing: '0.01em',
          },
        }}
      />
      <RouterProvider router={router} />
    </AuthProvider>
  </QueryClientProvider>,
);