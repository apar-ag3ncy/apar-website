'use client';

import Link from 'next/link';
import SocialLinks from './SocialLinks';

const SERVICES = [
  { label: 'UI/UX Design', href: '/services#design' },
  { label: 'Web Development', href: '/services#development' },
  { label: 'Branding', href: '/services#branding' },
  { label: 'Mobile Apps', href: '/services#mobile' },
  { label: 'Strategy', href: '/services#strategy' },
];

const PORTFOLIO = [
  { label: 'Case Studies', href: '/work' },
  { label: 'Featured Work', href: '/work#featured' },
  { label: 'Clients', href: '/work#clients' },
  { label: 'Industries', href: '/work#industries' },
];

const SOCIALS = [
  { platform: 'LinkedIn', url: 'https://linkedin.com' },
  { platform: 'Twitter', url: 'https://twitter.com' },
  { platform: 'Instagram', url: 'https://instagram.com' },
  { platform: 'Dribbble', url: 'https://dribbble.com' },
];

export default function Footer() {
  return (
    <footer className="relative w-full bg-black border-t border-white/5 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div>
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mb-4">
              <span className="text-black font-bold text-xl">A</span>
            </div>
            <p className="text-sm text-white/50 leading-relaxed max-w-xs">
              We craft digital experiences that push boundaries and deliver measurable results for ambitious brands.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Services
            </h4>
            <ul className="space-y-3">
              {SERVICES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/50 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portfolio */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Portfolio
            </h4>
            <ul className="space-y-3">
              {PORTFOLIO.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-white/50 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact
            </h4>
            <ul className="space-y-3 mb-6">
              <li className="text-sm text-white/50">hello@apar.agency</li>
              <li className="text-sm text-white/50">+1 (555) 000-0000</li>
              <li className="text-sm text-white/50">San Francisco, CA</li>
            </ul>
            <SocialLinks links={SOCIALS} size="sm" />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} Apar Agency. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-xs text-white/30 hover:text-white/60 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-white/30 hover:text-white/60 transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
