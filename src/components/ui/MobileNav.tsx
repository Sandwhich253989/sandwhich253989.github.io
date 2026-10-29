import { Menu } from 'lucide-react';
import { Button } from './button';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './sheet';

const links = [
  { href: '/', label: 'Home' },
  { href: '/blog/', label: 'Blog' },
  { href: '/writeups/', label: 'Machine writeups' },
];

export function MobileNav({ currentPath }: { currentPath: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="Open navigation" className="border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-strong)]">
          <Menu aria-hidden="true" size={21} />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[min(88vw,360px)] border-l border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]" aria-describedby="mobile-nav-description">
        <div className="px-5 pt-8">
          <SheetTitle className="text-xl font-bold text-[var(--color-text)]">Explore</SheetTitle>
          <SheetDescription id="mobile-nav-description" className="mt-1 text-[var(--color-muted)]">Writing and documented work</SheetDescription>
        </div>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-5 pt-7">
          {links.map((link) => {
            const active = link.href === '/' ? currentPath === '/' : currentPath.startsWith(link.href);
            return (
              <SheetClose asChild key={link.href}>
                <a href={link.href} aria-current={active ? 'page' : undefined} className={`rounded-lg px-4 py-3 text-base font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-teal)] ${active ? 'bg-white text-[#17171b]' : 'text-[var(--color-text)] hover:bg-[var(--color-surface-strong)]'}`}>
                  {link.label}
                </a>
              </SheetClose>
            );
          })}
          <SheetClose asChild>
            <a href="https://github.com/Sandwhich253989" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="button-primary mt-5 self-start px-4 py-2 text-sm">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false" className="shrink-0">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </SheetClose>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
