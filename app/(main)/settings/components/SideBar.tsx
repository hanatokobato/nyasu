'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BsSearch } from 'react-icons/bs';
import { GiCardRandom } from 'react-icons/gi';

const LINKS = [
  {
    href: '/settings/decks',
    label: 'Các chủ đề',
    Icon: GiCardRandom,
    // A deck's cards are part of Các chủ đề too.
    paths: ['/settings/decks', '/settings/cards'],
  },
  {
    href: '/settings/words',
    label: 'Tìm từ',
    Icon: BsSearch,
    paths: ['/settings/words'],
  },
];

const SideBar = () => {
  const pathname = usePathname();

  return (
    <div className="flex h-auto">
      <div className="flex flex-col h-full p-3 bg-navy shadow w-60 max-lg:w-full">
        <div className="space-y-3 max-lg:flex max-lg:items-center max-lg:gap-6 max-lg:space-y-0 max-sm:gap-2">
          <div className="flex items-center">
            <h2 className="text-xl font-bold text-white max-lg:whitespace-nowrap">
              Quản lý
            </h2>
          </div>
          <div className="flex-1">
            <ul className="pt-2 pb-4 space-y-1 text-sm max-lg:flex max-lg:gap-1 max-lg:space-y-0 max-lg:py-0">
              {LINKS.map(({ href, label, Icon, paths }) => {
                const isActive = paths.some((path) =>
                  pathname.startsWith(path)
                );
                // The page you are on starts over. A Link would keep it as it
                // is, with a search showing that the address no longer has.
                const PageLink = pathname === href ? 'a' : Link;
                return (
                  <li key={href} className="rounded-sm">
                    <PageLink
                      href={href}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex items-center p-2 space-x-3 rounded-md max-sm:space-x-2 ${
                        isActive
                          ? 'bg-white/10 font-semibold text-white'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Icon className="w-6 h-6 max-sm:w-5 max-sm:h-5" />
                      <span className="whitespace-nowrap">{label}</span>
                    </PageLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SideBar;
