
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';

import App from './App.jsx';
import { SavedJobsProvider } from './context/SavedJobsContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId="1029610461117-6nfgrkombjf2igkc44h80mt5gi688ngt.apps.googleusercontent.com">
      <BrowserRouter>
        <SavedJobsProvider>
          <App />
        </SavedJobsProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
