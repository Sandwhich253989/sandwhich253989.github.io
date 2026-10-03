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
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </SheetClose>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
