import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-slate-950 py-8 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="rounded bg-indigo-600 p-1.5 text-white">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-white">CollegeSphere</span>
          </div>

          {/* Links */}
          <div className="flex gap-6 text-sm">
            <Link href="/colleges" className="hover:text-white transition-colors">
              Colleges
            </Link>
            <Link href="/compare" className="hover:text-white transition-colors">
              Compare Tool
            </Link>
            <Link href="/predictor" className="hover:text-white transition-colors">
              Rank Predictor
            </Link>
            <Link href="/discussions" className="hover:text-white transition-colors">
              Q&A Discussions
            </Link>
          </div>

          {/* Credits */}
          <div className="text-xs">
            © {new Date().getFullYear()} CollegeSphere. Built with Next.js, Prisma, & TailwindCSS.
          </div>
        </div>
      </div>
    </footer>
  );
}
