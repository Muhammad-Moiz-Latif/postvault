import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { router } from './routes';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './context/authContext';
import './index.css'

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
