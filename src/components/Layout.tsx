import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        Her Little Space · A gentle, temporary corner kept just for Nazneen &amp;
        Habeeb.
      </footer>
    </div>
  );
}
