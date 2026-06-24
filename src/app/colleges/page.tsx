'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, IndianRupee, Star, SlidersHorizontal, BookOpen, GraduationCap, ChevronLeft, ChevronRight, Grid, AlertCircle } from 'lucide-react';

interface College {
  id: string;
  name: string;
  slug: string;
  description: string;
  location: string;
  state: string;
  rating: number;
  fees: number;
  type: string;
  establishedYear: number;
  studentFacultyRatio: string;
  coverImage: string;
  logoImage: string;
  placements: Array<{ avgPackage: number; highestPackage: number }>;
  courses: Array<{ name: string; stream: string }>;
}

function CollegesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Search/Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [stream, setStream] = useState(searchParams.get('stream') || '');
  const [state, setState] = useState(searchParams.get('state') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '0');
  const [maxFees, setMaxFees] = useState(searchParams.get('maxFees') || '2000000');
  const [sortBy, setSortBy] = useState('rating');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Data states
  const [colleges, setColleges] = useState<College[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalColleges, setTotalColleges] = useState(0);
  const [loading, setLoading] = useState(true);

  // States available
  const statesList = ['Maharashtra', 'Rajasthan', 'Delhi', 'Gujarat', 'Karnataka', 'Tamil Nadu'];
  const streamsList = ['Engineering', 'Management', 'Medical', 'Design', 'Commerce', 'Science'];

  const fetchColleges = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (stream) params.append('stream', stream);
      if (state) params.append('state', state);
      if (type) params.append('type', type);
      if (minRating !== '0') params.append('minRating', minRating);
      if (maxFees !== '2000000') params.append('maxFees', maxFees);
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);
      params.append('page', page.toString());
      params.append('limit', '6');

      const res = await fetch(`/api/colleges?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setColleges(data.colleges);
        setTotalPages(data.totalPages);
        setTotalColleges(data.total);
      }
    } catch (err) {
      console.error('Failed to fetch colleges:', err);
    } finally {
      setLoading(false);
    }
  }, [search, stream, state, type, minRating, maxFees, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchColleges();
  }, [fetchColleges]);

  // Reset filters
  const handleClearFilters = () => {
    setSearch('');
    setStream('');
    setState('');
    setType('');
    setMinRating('0');
    setMaxFees('2000000');
    setSortBy('rating');
    setSortOrder('desc');
    setPage(1);
    router.replace('/colleges');
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-indigo-500" />
            Explore Colleges
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Showing {totalColleges} colleges matching your specifications
          </p>
        </div>

        {/* Sorting controls */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">Sort by</span>
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [by, order] = e.target.value.split('-');
              setSortBy(by);
              setSortOrder(order);
              setPage(1);
            }}
            className="glass-input text-sm rounded-lg px-3 py-1.5 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="rating-desc">Rating: High to Low</option>
            <option value="fees-asc">Fees: Low to High</option>
            <option value="fees-desc">Fees: High to Low</option>
            <option value="name-asc">Alphabetical: A-Z</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="glass-card p-6 rounded-2xl h-fit lg:sticky lg:top-24 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white flex items-center gap-2 text-base">
              <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
              Filters
            </h2>
            <button
              onClick={handleClearFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <hr className="border-white/5" />

          {/* Search Box */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Search Keyword</label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="College name, location..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg glass-input"
              />
            </div>
          </div>

          {/* Stream Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stream / Category</label>
            <select
              value={stream}
              onChange={(e) => {
                setStream(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-sm rounded-lg glass-input cursor-pointer"
            >
              <option value="">All Streams</option>
              {streamsList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Location/State selection */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">State</label>
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-sm rounded-lg glass-input cursor-pointer"
            >
              <option value="">All States</option>
              {statesList.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* College Ownership Type */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</label>
            <div className="flex gap-2">
              {['Public', 'Private'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    const nextVal = type === t ? '' : t;
                    setType(nextVal);
                    setPage(1);
                  }}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    type === t
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Fees range filter */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Max Fees (Annual)</label>
              <span className="text-xs font-semibold text-indigo-400">
                ₹{parseInt(maxFees) >= 2000000 ? '20L+' : `${(parseInt(maxFees) / 100000).toFixed(1)}L`}
              </span>
            </div>
            <input
              type="range"
              min="10000"
              max="2000000"
              step="50000"
              value={maxFees}
              onChange={(e) => {
                setMaxFees(e.target.value);
                setPage(1);
              }}
              className="w-full accent-indigo-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rating filter */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Minimum Rating</label>
            <div className="flex gap-1">
              {[0, 3.5, 4.0, 4.5].map((stars) => (
                <button
                  key={stars}
                  onClick={() => {
                    setMinRating(stars.toString());
                    setPage(1);
                  }}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                    parseFloat(minRating) === stars
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {stars === 0 ? 'Any' : `${stars}★`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results grid */}
        <div className="lg:col-span-3 flex flex-col gap-8">
          {loading ? (
            // Shimmer Placeholders
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((id) => (
                <div key={id} className="glass-card rounded-2xl overflow-hidden h-96 animate-pulse">
                  <div className="h-44 bg-slate-900" />
                  <div className="p-6 flex flex-col gap-4">
                    <div className="h-6 w-3/4 bg-slate-900 rounded" />
                    <div className="h-4 w-1/2 bg-slate-900 rounded" />
                    <hr className="border-white/5" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-8 bg-slate-900 rounded" />
                      <div className="h-8 bg-slate-900 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : colleges.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {colleges.map((college) => {
                const placement = college.placements?.[0];
                return (
                  <Link
                    key={college.id}
                    href={`/colleges/${college.slug}`}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group"
                  >
                    {/* Cover image */}
                    <div className="relative h-44 bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={college.coverImage}
                        alt={college.name}
                        className="w-full h-full object-cover group-hover:scale-102 transition-all duration-300"
                      />
                      <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {college.rating || 'N/A'}
                      </div>
                      <div className="absolute bottom-4 left-4 px-2 py-1 rounded bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-indigo-400">
                        {college.type}
                      </div>
                    </div>

                    {/* Description & specs */}
                    <div className="p-6 flex flex-col flex-grow justify-between gap-4">
                      <div className="flex flex-col gap-1.5">
                        <h2 className="font-bold text-lg text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                          {college.name}
                        </h2>
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                          <MapPin className="h-3.5 w-3.5" />
                          {college.location}
                        </div>
                      </div>

                      {/* Snippet of courses offered */}
                      <div className="flex flex-wrap gap-1.5">
                        {college.courses.slice(0, 2).map((course, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/10"
                          >
                            {course.name}
                          </span>
                        ))}
                        {college.courses.length > 2 && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-400">
                            +{college.courses.length - 2} more
                          </span>
                        )}
                      </div>

                      <hr className="border-white/5" />

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex flex-col">
                          <span className="text-slate-500 text-[10px] uppercase font-semibold">Annual Fees</span>
                          <span className="font-semibold text-slate-200 mt-0.5 flex items-center gap-0.5">
                            <IndianRupee className="h-3.5 w-3.5" />
                            {college.fees >= 100000
                              ? `${(college.fees / 100000).toFixed(1)} Lakhs`
                              : college.fees.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-slate-500 text-[10px] uppercase font-semibold">Avg Package</span>
                          <span className="font-semibold text-emerald-400 mt-0.5">
                            {placement ? `₹${placement.avgPackage} LPA` : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            // Empty State
            <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center gap-4 justify-center h-96">
              <AlertCircle className="h-12 w-12 text-slate-500" />
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold text-lg text-white">No Colleges Found</h3>
                <p className="text-sm text-slate-400">
                  Try adjusting your search criteria, raising your fees limit, or selecting other streams.
                </p>
              </div>
              <button
                onClick={handleClearFilters}
                className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors text-sm cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="p-2 rounded-lg glass-card border border-white/5 hover:border-indigo-500 text-slate-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="text-sm text-slate-300">
                Page <span className="font-semibold text-white">{page}</span> of {totalPages}
              </div>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="p-2 rounded-lg glass-card border border-white/5 hover:border-indigo-500 text-slate-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Colleges() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500" />
      </div>
    }>
      <CollegesContent />
    </Suspense>
  );
}
