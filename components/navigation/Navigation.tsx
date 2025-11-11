'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { db } from '@/lib/instantdb/client';

export default function Navigation() {
  const pathname = usePathname();
  const { user } = db.useAuth();

  return (
    <nav className="nav">
      <div className="nav-content">
        <div className="nav-links">
          <Link href="/browse" className={`nav-link ${pathname === '/browse' ? 'active' : ''}`}>
            Browse
          </Link>
          <Link href="/create" className={`nav-link ${pathname === '/create' ? 'active' : ''}`}>
            Create
          </Link>
        </div>
        <div className="user-info">
          {user ? (
            <>
              <span className="user-email">{user.email || 'User'}</span>
              <button onClick={() => db.auth.signOut()} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="login-link">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

