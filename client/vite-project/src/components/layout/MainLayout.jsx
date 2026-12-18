import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Standard page shell wrapping Navbar, active route content, and Footer.
 */
function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf8] text-slate-800">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;
