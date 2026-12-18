import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CompareTray from './components/CompareTray.jsx';
import FloatingWhatsApp from './components/FloatingWhatsApp.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { useLang } from './i18n/LanguageContext.jsx';
import About from './pages/About.jsx';
import Categories from './pages/Categories.jsx';
import Compare from './pages/Compare.jsx';
import Contact from './pages/Contact.jsx';
import Faq from './pages/Faq.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import Policies from './pages/Policies.jsx';
import PolicyDetail from './pages/PolicyDetail.jsx';
import Privacy from './pages/Privacy.jsx';
import Tools from './pages/Tools.jsx';

// The admin area is a separate chunk so public visitors never download it.
const Admin = lazy(() => import('./pages/admin/Admin.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { t } = useLang();
  return (
    <>
      <ScrollToTop />
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <Suspense fallback={<div className="wrap py-20" role="status">{t('common.loading')}</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/policies/:id" element={<PolicyDetail />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <CompareTray />
      <FloatingWhatsApp />
    </>
  );
}
