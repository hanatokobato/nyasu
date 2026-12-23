'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GiCardRandom } from 'react-icons/gi';

// A deck's cards are part of Các chủ đề too.
const DECK_PATHS = ['/settings/decks', '/settings/cards'];

const SideBar = () => {
  const pathname = usePathname();
  const isInDecks = DECK_PATHS.some((path) => pathname.startsWith(path));

  return (
    <div className="flex h-auto">
      <div className="flex flex-col h-full p-3 bg-navy shadow w-60 max-lg:w-full">
        <div className="space-y-3 max-lg:flex max-lg:items-center max-lg:gap-6 max-lg:space-y-0">
          <div className="flex items-center">
            <h2 className="text-xl font-bold text-white">Quản lý</h2>
          </div>
          <div className="flex-1">
            <ul className="pt-2 pb-4 space-y-1 text-sm max-lg:py-0">
              <li className="rounded-sm">
                <Link
                  href="/settings/decks"
                  aria-current={isInDecks ? 'true' : undefined}
                  className={`flex items-center p-2 space-x-3 rounded-md ${
                    isInDecks
                      ? 'bg-white/10 font-semibold text-white'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <GiCardRandom className="w-6 h-6" />
                  <span>Các chủ đề</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SideBar;
