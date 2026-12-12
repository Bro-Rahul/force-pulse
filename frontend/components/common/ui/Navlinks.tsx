"use client"
import { HEADER_NAV_LINKS, NavLink } from '@/constants/navigation';
import { cn } from '@/utils/cn';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavlinksProps {
    links: NavLink[]
}


const Navlinks = ({ links }: NavlinksProps) => {
    const path = usePathname();
    return (
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-gutter-lg">
            {links.map(({ href, label }) => <Link
                key={label}
                href={href}
                className={cn(
                    "font-label text-label-lg py-1 border-b-2 transition-colors duration-state-change ease-state-change focus-ring",
                    href === path
                        ? "text-primary border-primary"
                        : "text-on-surface-variant border-transparent hover:text-primary",
                )}
            >
                {label}
            </Link>)}
        </nav>
    )
}

export default Navlinks