'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useMemo, useRef, useState } from 'react';
import { useOutsideClicked } from '@/hooks/useOutsideAlerter';
import JwtDecode from 'jwt-decode';
import Wordmark from './Wordmark';

const Header = () => {
  const { status, data: session } = useSession();
  const pathname = usePathname();
  const [isOpenMenu, setIsOpenMenu] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useOutsideClicked(menuRef, () => setIsOpenMenu(false));
  if (
    status === 'authenticated' &&
    new Date() >
      new Date(1000 * JwtDecode<{ exp: number }>(session?.user.auth_token).exp)
  ) {
    signOut();
  }

  const isLoggedIn = useMemo(() => status === 'authenticated', [status]);
  const isAdminLoggedIn = useMemo(
    () => status === 'authenticated' && session.user?.role === 'ADMIN',
    [status, session]
  );

  const tabs = [
    {
      href: '/',
      label: 'Ôn tập',
      active: pathname === '/review' || pathname === '/',
    },
    { href: '/decks', label: 'Học từ mới', active: pathname === '/decks' },
    { href: '/pokedex', label: 'Pokédex', active: pathname === '/pokedex' },
  ];
  const menuLinks = [
    ...(isAdminLoggedIn ? [{ href: '/settings', label: 'Quản lý' }] : []),
    { href: '/account', label: 'Tài khoản' },
    { href: '/auth/logout', label: 'Đăng xuất' },
  ];

  return (
    <header className="absolute top-0 h-16 w-full bg-navy bg-stripes max-lg:h-14">
      <nav className="flex h-full items-center px-8 max-lg:px-3">
        <div className="flex-1">
          <Wordmark className="text-2xl text-white max-lg:text-xl" />
        </div>
        {isLoggedIn && (
          <div className="flex h-full gap-8 max-lg:gap-4">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={tab.active ? 'page' : undefined}
                className={`relative flex h-full items-center font-semibold max-lg:whitespace-nowrap max-lg:text-sm ${
                  tab.active ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                {tab.label}
                {tab.active && (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-accent" />
                )}
              </Link>
            ))}
          </div>
        )}
        <div className="flex flex-1 justify-end">
          {!isLoggedIn && (
            <Link href="/auth/login" className="font-bold text-white">
              Đăng nhập
            </Link>
          )}
          {isLoggedIn && (
            <div ref={menuRef}>
              <button
                type="button"
                aria-label="Mở menu"
                aria-expanded={isOpenMenu}
                className="block h-9 w-9 rounded-full border-2 border-white bg-action-gradient max-lg:h-7 max-lg:w-7"
                onClick={() => setIsOpenMenu((isOp) => !isOp)}
              />
              {isOpenMenu && (
                <div className="absolute right-2.5 top-16 z-50 w-11/12 max-w-xs rounded-2xl bg-white p-2 text-navy shadow-card max-lg:top-14">
                  {menuLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block rounded-xl px-4 py-3 font-semibold hover:bg-page"
                      onClick={() => setIsOpenMenu((isOp) => !isOp)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
