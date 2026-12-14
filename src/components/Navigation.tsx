import Link from 'next/link';

const home = { href: '/', label: 'About' };
const navItems = [
  { href: '/#work', label: 'Work' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#writing', label: 'Notes' },
  { href: '/#life', label: 'Life' },
  { href: '/#contact', label: 'Contact ↗' },
];

export function Navigation() {
  return (
    <nav
      aria-label="Main navigation"
      className="journal-nav flex flex-col sm:flex-row sm:items-center sm:justify-between"
    >
      <Link
        href={home.href}
        aria-label={`A Work in Progress — ${home.label}`}
        className="book flex min-h-11 items-center text-2xl italic tracking-tight text-muted"
      >
        A Work in Progress
      </Link>
      <div className="flex justify-between sm:gap-6 lg:gap-8">
        {navItems.map(({ href, label }) => (
          <Link key={href} href={href} className="flex min-h-11 items-center">
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
