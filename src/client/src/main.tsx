import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../app/layout/styles.css'
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { Provider } from 'react-redux';
import { store } from '../app/store/store';
import { RouterProvider } from 'react-router-dom';
import { router } from '../app/routers/AppRoutes';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './i18n';

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <StrictMode>
      <ToastContainer position='bottom-right' hideProgressBar theme='colored' />
      <RouterProvider router={router} />
    </StrictMode>
  </Provider>
)
