'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface BottomNavProps {
  onAddClick: () => void;
}

export function BottomNav({ onAddClick }: BottomNavProps) {
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname.startsWith('/report');
  const isProfile = pathname === '/profile';

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-surface px-4 py-2 pb-safe">
      <div className="flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              isHome ? 'bg-surface' : ''
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isHome ? 'text-white' : 'text-text-secondary'}
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span className={isHome ? 'text-white' : 'text-text-secondary'}>Home</span>
          </Link>

          <Link
            href="/profile"
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              isProfile ? 'bg-surface' : ''
            }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isProfile ? 'text-white' : 'text-text-secondary'}
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>
        </div>

        <button
          onClick={onAddClick}
          className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-100 active:scale-95 transition-all"
          aria-label="Add report"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="black"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
