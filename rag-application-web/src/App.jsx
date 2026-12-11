// src/App.jsx
import React, { useMemo } from 'react';
import { ThemeProvider } from '@mui/material/styles';
// import { Provider } from 'react-redux';
// import { BrowserRouter } from 'react-router-dom';
// import { Toaster } from 'sonner';
import { GlobalStyles, CssBaseline } from '@mui/material';
import { ToastProvider } from './components/toast/ToastProvider';

import { neonTheme } from './theme/theme';
// import { store } from './store';           // your redux store
import { AppRoutes } from './routes/index';

const globalScrollbarStyles = {
  '*': {
    scrollbarWidth: 'thin',
    scrollbarColor: 'rgba(0,229,255,0.35) transparent',
  },
  '*::-webkit-scrollbar': { width: 8, height: 8 },
  '*::-webkit-scrollbar-track': { background: 'transparent' },
  '*::-webkit-scrollbar-thumb': {
    background: 'rgba(0,229,255,0.25)',
    borderRadius: 4,
    border: '2px solid transparent',
    backgroundClip: 'content-box',
  },
  '*::-webkit-scrollbar-thumb:hover': {
    background: 'rgba(0,229,255,0.55)',
    backgroundClip: 'content-box',
  },
};

function App() {
  const theme = useMemo(() => neonTheme('dark'), []);

  return (
    // <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={globalScrollbarStyles} />
      {/* <BrowserRouter> */}
      <ToastProvider
        position="bottom-right"
        duration={4000}
        maxVisible={5}
        closable
        pauseOnHover
      >

        <AppRoutes />
      </ToastProvider>
      {/* </BrowserRouter> */}
      {/* <Toaster richColors /> */}
    </ThemeProvider>
    // </Provider>
  );
}

export default App;