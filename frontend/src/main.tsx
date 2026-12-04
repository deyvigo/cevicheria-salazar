import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import '@/styles/global.css';
import { queryClient } from '@/lib/query-client';
import { AuthProvider } from '@/context/auth-context';
import { router } from '@/router';
import { trackScrollPositions } from '@/lib/back-scroll';

trackScrollPositions(router);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
