import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import PageTransition from './PageTransition';

export default function Layout() {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}
