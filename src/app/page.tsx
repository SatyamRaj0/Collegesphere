'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Award, GitCompare, MessageSquare, BookOpen, MapPin, Star, IndianRupee } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/colleges');
    }
  };

  const streams = [
    { name: 'Engineering', count: 'IITs, NITs, BITS', icon: BookOpen, color: 'from-blue-500 to-indigo-500' },
    { name: 'Management', count: 'IIMs, FMS, XLRI', icon: Award, color: 'from-purple-500 to-pink-500' },
    { name: 'Medical', count: 'AIIMS, JIPMER', icon: Star, color: 'from-red-500 to-orange-500' },
    { name: 'Design', count: 'NID, NIFT, IITs', icon: GitCompare, color: 'from-green-500 to-teal-500' },
  ];

  const featuredColleges = [
    {
      name: 'Indian Institute of Technology, Bombay (IITB)',
      slug: 'iit-bombay',
      location: 'Mumbai, Maharashtra',
      fees: '₹2.2 Lakhs / yr',
      rating: 4.8,
      avgPackage: '₹23.5 LPA',
      image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'Indian Institute of Management, Ahmedabad (IIMA)',
      slug: 'iim-ahmedabad',
      location: 'Ahmedabad, Gujarat',
      fees: '₹12.5 Lakhs / yr',
      rating: 4.9,
      avgPackage: '₹34.5 LPA',
      image: 'https://images.unsplash.com/photo-1607237138185-eedd996ece57?auto=format&fit=crop&q=80&w=600',
    },
    {
      name: 'All India Institute of Medical Sciences (AIIMS)',
      slug: 'aiims-delhi',
      location: 'New Delhi, Delhi',
      fees: '₹1,628 / yr',
      rating: 4.7,
      avgPackage: '₹18.0 LPA',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600',
    },
  ];

  return (
    <div className="flex flex-col gap-16 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-fade-in">
      {/* Hero Section */}
      <section className="text-center flex flex-col items-center gap-6 py-12 md:py-20 relative">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-400 bg-clip-text text-transparent max-w-4xl leading-tight">
          Find Your Future. Discover Your Perfect College.
        </h1>
        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl leading-relaxed">
          Search over top institutions, compare packages & course fees, predict cutoff eligibility, and discuss campuses with verified students.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="w-full max-w-2xl mt-4">
          <div className="relative flex items-center glass-card rounded-2xl overflow-hidden p-1">
            <Search className="absolute left-4 text-slate-400 h-5 w-5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by college name, city, course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-4 pl-12 pr-28 bg-transparent text-white border-0 focus:ring-0 text-base placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all shadow-md cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Quick Tools Callout */}
        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Link
            href="/predictor"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/5 hover:border-white/10 transition-all font-medium"
          >
            <Award className="h-5 w-5 text-indigo-400" />
            Rank Predictor
          </Link>
          <Link
            href="/compare"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/5 hover:border-white/10 transition-all font-medium"
          >
            <GitCompare className="h-5 w-5 text-indigo-400" />
            Compare Colleges
          </Link>
          <Link
            href="/discussions"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/5 hover:border-white/10 transition-all font-medium"
          >
            <MessageSquare className="h-5 w-5 text-indigo-400" />
            Discussion Board
          </Link>
        </div>
      </section>

      {/* Streams Grid */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl sm:text-3xl font-bold">Explore by Categories</h2>
          <p className="text-slate-400 text-sm">Discover popular institutions categorized by stream and specialization.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {streams.map((stream) => {
            const Icon = stream.icon;
            return (
              <div
                key={stream.name}
                onClick={() => router.push(`/colleges?stream=${encodeURIComponent(stream.name)}`)}
                className="glass-card p-6 rounded-2xl cursor-pointer flex items-center gap-4 relative overflow-hidden group"
              >
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stream.color} text-white`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{stream.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{stream.count}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Colleges */}
      <section className="flex flex-col gap-6">
        <div className="flex justify-between items-end">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold">Featured Institutions</h2>
            <p className="text-slate-400 text-sm">Top ranked universities with proven academic records and solid placements.</p>
          </div>
          <Link href="/colleges" className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            View All Colleges →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredColleges.map((college) => (
            <Link
              key={college.slug}
              href={`/colleges/${college.slug}`}
              className="glass-card rounded-2xl overflow-hidden group flex flex-col h-full"
            >
              {/* College Cover Image */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={college.image}
                  alt={college.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {college.rating}
                </div>
              </div>
              {/* College Card Details */}
              <div className="p-6 flex flex-col flex-grow gap-4">
                <div>
                  <h3 className="font-bold text-lg text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                    {college.name}
                  </h3>
                  <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {college.location}
                  </div>
                </div>

                <hr className="border-white/5" />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-slate-500 text-xs">Annual Fees</div>
                    <div className="font-semibold text-slate-200 mt-0.5 flex items-center gap-0.5">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {college.fees.replace('₹', '')}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs">Avg. Package</div>
                    <div className="font-semibold text-emerald-400 mt-0.5">{college.avgPackage}</div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature Teasers / Info Blocks */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
        {/* Predictor Teaser */}
        <div className="glass-card p-8 rounded-3xl flex flex-col justify-between items-start gap-6 border-l-4 border-l-indigo-600 bg-gradient-to-r from-slate-900/50 to-transparent">
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400 w-fit">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">Eligibility Cutoff Predictor</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Unsure where your ranks or scores will take you? Enter your JEE Main, NEET, CAT, or SAT performance stats, and calculate matching admission cutoffs instantly.
            </p>
          </div>
          <Link
            href="/predictor"
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all hover:shadow-lg hover:shadow-indigo-600/20"
          >
            Start Predicting
          </Link>
        </div>

        {/* Discussions Teaser */}
        <div className="glass-card p-8 rounded-3xl flex flex-col justify-between items-start gap-6 border-l-4 border-l-pink-600 bg-gradient-to-r from-slate-900/50 to-transparent">
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-pink-500/10 p-3 text-pink-400 w-fit">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">Q&A Student Forum</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Have doubts about campus hostels, placement cell activities, exam cutoffs, or semester workloads? Ask questions or answer peer threads in our discussion forum.
            </p>
          </div>
          <Link
            href="/discussions"
            className="px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-medium transition-all hover:shadow-lg hover:shadow-pink-600/20"
          >
            Browse Discussions
          </Link>
        </div>
      </section>
    </div>
  );
}
