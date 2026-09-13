import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { createBrowserRouter, RouterProvider, createRoutesFromElements, Route } from 'react-router-dom';
import App from './App';
import './index.css';
import './lib/i18n';
import {AuthProvider} from './context/AuthContext';
import {DataProvider} from './context/DataContext';
import {NotificationProvider} from './context/NotificationContext';
import {ShowcaseProvider} from './context/ShowcaseContext';
import {ThemeProvider} from './context/ThemeContext';
import {QueryProvider} from './context/QueryProvider';
import {HorsesSyncProvider} from './context/HorsesSyncProvider';
import {ErrorBoundary} from './components/ErrorBoundary';

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/*" element={<App />} />
  )
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryProvider>
        <AuthProvider>
          <ThemeProvider>
            <DataProvider>
              <HorsesSyncProvider>
                <NotificationProvider>
                  <ShowcaseProvider>
                    <RouterProvider router={router} />
                  </ShowcaseProvider>
                </NotificationProvider>
              </HorsesSyncProvider>
            </DataProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryProvider>
    </ErrorBoundary>
  </StrictMode>,
);
