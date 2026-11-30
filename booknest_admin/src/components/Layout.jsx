import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container">BookNest Admin</div>
      </header>
      <main className="app-main container">
        <Outlet />
      </main>
    </div>
  );
}
