import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux';
import { store } from './redux/store.js';
import ErrorBoundary from './components/layout/ErrorBoundary.jsx';
import { ToastProvider } from './components/toast/ToastProvider';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ToastProvider
          position="bottom-right"
          duration={4000}
          maxVisible={5}
          closable
          pauseOnHover
        >

          {/* <AppRoutes /> */}
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </ToastProvider>
      </Provider>
    </BrowserRouter>
  </StrictMode>,
)
