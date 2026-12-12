import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import PackagesPage from './pages/PackagesPage';
import PortfolioPage from './pages/PortfolioPage';
import PortfolioDetailsPage from './pages/PortfolioDetailsPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProjectEditorPage from './pages/admin/AdminProjectEditorPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminPreviewPage from './pages/admin/AdminPreviewPage';
import VideoDashboardPage from './pages/admin/VideoDashboardPage';
import BlogPage from './pages/BlogPage';
import ContactPage from './pages/ContactPage';
import ProductsPage from './pages/ProductsPage';
import HostingPage from './pages/HostingPage';
import LandingPageProductPage from './pages/LandingPageProductPage';
import SwapnoAIPage from './pages/SwapnoAIPage';
import FloatingContact from './components/ui/Floatingcontact';
import ChatNudge from './components/ui/Chatnudge';
import CustomCursor from './components/ui/Customcursor';
import IntroExperience from './components/intro/IntroExperience';
import About from './pages/About';

// Helper to scroll to top on page navigation
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
        {/* <IntroExperience/> */}
        <FloatingContact />
        <CustomCursor/>
        <ChatNudge brandName="Swapno Tech" />
        <div className="min-h-screen flex flex-col bg-white text-zinc-900">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/portfolio/:slug" element={<PortfolioDetailsPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/portfolio" element={<AdminDashboardPage />} />
              <Route path="/admin/portfolio/new" element={<AdminProjectEditorPage />} />
              <Route path="/admin/portfolio/edit/:id" element={<AdminProjectEditorPage />} />
              <Route path="/admin/portfolio/preview/:id" element={<AdminPreviewPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/hosting" element={<HostingPage />} />
              <Route path="/products/landing-page" element={<LandingPageProductPage />} />
              <Route path="/products/swapno-ai" element={<SwapnoAIPage />} />
              {/* Catch-all redirect to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
  );
}