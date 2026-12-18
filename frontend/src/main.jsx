import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import { CatalogueProvider } from './lib/catalogue.jsx';
import { CompareProvider } from './lib/compare.jsx';
import { ToastProvider } from './lib/toast.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <CatalogueProvider>
          <CompareProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </CompareProvider>
        </CatalogueProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);
