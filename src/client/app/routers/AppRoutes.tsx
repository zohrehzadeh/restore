import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../layout/App";
import HomePage from "../../features/home/HomePage";
import Catalog from "../../features/catalog/Catalog";
import ProductDetails from "../../features/catalog/ProductDetails";
import AboutPage from "../../features/about/AboutPage";
import ContactPage from "../../features/contact/ContactPage";
import ServerError from "../errors/ServerError";
import NotFound from "../errors/NotFound";
import BasketPage from "../../features/basket/BasketPage";
import LoginForm from "../../features/account/LoginForm";
import RegisterForm from "../../features/account/RegisterForm";
import RequireAuth from "./RequireAuth";
import CheckoutPage from "../../features/checkout/CheckoutPage";
import CheckoutSuccess from "../../features/checkout/CheckoutSuccess";
import OrdersPage from "../../features/orders/OrdersPage";
import OrderDetailedPage from "../../features/orders/OrderDetailedPage";
import InventoryPage from "../../features/admin/InventoryPage";
import AdminDashboardPage from "../../features/admin/AdminDashboardPage";
import AdminOrdersPage from "../../features/admin/AdminOrdersPage";
import AdminUsersPage from "../../features/admin/AdminUsersPage";
import PrivacyPolicyPage from "../../features/legal/PrivacyPolicyPage";

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {element: <RequireAuth />, children: [
        {path: 'checkout', element: <CheckoutPage />},
        {path: 'checkout/success', element: <CheckoutSuccess />},
        {path: 'orders', element: <OrdersPage />},
        {path: 'orders/:id', element: <OrderDetailedPage />}
      ]},
      {element: <RequireAuth roles={['Admin']} />, children: [
        {path: 'admin', element: <AdminDashboardPage />},
        {path: 'admin/orders', element: <AdminOrdersPage />},
        {path: 'admin/users', element: <AdminUsersPage />},
        {path: 'inventory', element: <InventoryPage />}
      ]},
      { path: '', element: <HomePage /> },
      { path: '/catalog', element: <Catalog /> },
      { path: '/catalog/:id', element: <ProductDetails /> },
      { path: '/basket', element: <BasketPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/privacy', element: <PrivacyPolicyPage /> },
      { path: '/login', element: <LoginForm /> },
      { path: '/register', element: <RegisterForm /> },
      {path: '/server-error', element: <ServerError />},
      {path: '/not-found', element: <NotFound />},
      {path: '*', element: <Navigate replace to='/not-found' />}  // catch-all
    ]
  }
])