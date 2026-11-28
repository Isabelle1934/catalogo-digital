import { HashRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './contexts/StoreContext';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductPage } from './pages/ProductPage';
import { InterestListPage } from './pages/InterestListPage';
import { AboutPage, ContactPage, NotFoundPage } from './pages/InfoPages';
import { LoginPage } from './pages/admin/LoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ProductsAdminPage } from './pages/admin/ProductsAdminPage';
import { ProductFormPage } from './pages/admin/ProductFormPage';
import { CategoriesAdminPage } from './pages/admin/CategoriesAdminPage';
import { StoreSettingsPage } from './pages/admin/StoreSettingsPage';
import { DataPage } from './pages/admin/DataPage';

/**
 * HashRouter (URLs com #) funciona em qualquer hospedagem estática
 * sem configurar redirecionamentos — inclusive GitHub Pages.
 */
export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <StoreProvider>
          <CartProvider>
            <AuthProvider>
              <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <ScrollToTop />
                <Routes>
                  <Route element={<PublicLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="produtos" element={<ProductsPage />} />
                    <Route path="produto/:slug" element={<ProductPage />} />
                    <Route path="lista" element={<InterestListPage />} />
                    <Route path="sobre" element={<AboutPage />} />
                    <Route path="contato" element={<ContactPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                  <Route path="admin/login" element={<LoginPage />} />
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="produtos" element={<ProductsAdminPage />} />
                    <Route path="produtos/novo" element={<ProductFormPage />} />
                    <Route path="produtos/:id" element={<ProductFormPage />} />
                    <Route path="categorias" element={<CategoriesAdminPage />} />
                    <Route path="loja" element={<StoreSettingsPage />} />
                    <Route path="dados" element={<DataPage />} />
                  </Route>
                </Routes>
              </HashRouter>
            </AuthProvider>
          </CartProvider>
        </StoreProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}
