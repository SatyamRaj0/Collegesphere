'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { GitCompare, Star, Mail, Calendar, Trash2, ArrowRight, Bookmark } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface SavedCollege {
  id: string;
  collegeId: string;
  college: {
    id: string;
    name: string;
    slug: string;
    location: string;
    rating: number;
    fees: number;
    coverImage: string;
    placements: Array<{ avgPackage: number }>;
  };
}

interface SavedComparison {
  id: string;
  name: string;
  collegeIds: string[];
  createdAt: string;
}

export default function UserProfile() {
  const { user } = useAuth();
  const router = useRouter();

  // Data states
  const [savedColleges, setSavedColleges] = useState<SavedCollege[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'colleges' | 'comparisons'>('colleges');

  // Load user data
  useEffect(() => {
    async function loadUserData() {
      try {
        setLoading(true);
        const res = await fetch('/api/user/saved');
        if (res.ok) {
          const data = await res.json();
          setSavedColleges(data.savedColleges);
          setSavedComparisons(data.savedComparisons);
        }
      } catch (err) {
        console.error('Failed to load profile saves:', err);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      loadUserData();
    }
  }, [user]);

  // Remove saved college
  const handleRemoveCollege = async (collegeId: string) => {
    try {
      const res = await fetch(`/api/user/saved?action=unsave_college&collegeId=${collegeId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSavedColleges(savedColleges.filter((sc) => sc.collegeId !== collegeId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete saved comparison
  const handleDeleteComparison = async (comparisonId: string) => {
    try {
      const res = await fetch(`/api/user/saved?action=delete_comparison&comparisonId=${comparisonId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSavedComparisons(savedComparisons.filter((sc) => sc.id !== comparisonId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Redirect to comparison
  const handleViewComparison = (collegeIds: string[]) => {
    router.push(`/compare?ids=${collegeIds.join(',')}`);
  };

  if (!user) {
    return null; // Next.js middleware handles routing to login
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Profile Info Header */}
      <div className="glass-card p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 border-l-4 border-l-indigo-600 bg-gradient-to-r from-slate-900/50 to-transparent">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-indigo-600 flex items-center justify-center font-bold text-white text-2xl">
            {user.name[0]}
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-white leading-tight">{user.name}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400 text-xs mt-1">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-indigo-400" />
                {user.email}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex flex-col gap-6">
        <div className="flex border-b border-white/10 gap-2">
          <button
            onClick={() => setActiveSubTab('colleges')}
            className={`px-6 py-3 border-b-2 text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'colleges'
                ? 'border-indigo-500 text-white bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            Saved Colleges ({savedColleges.length})
          </button>
          <button
            onClick={() => setActiveSubTab('comparisons')}
            className={`px-6 py-3 border-b-2 text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'comparisons'
                ? 'border-indigo-500 text-white bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitCompare className="h-4 w-4" />
            Saved Comparisons ({savedComparisons.length})
          </button>
        </div>

        {/* Tab contents */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500" />
          </div>
        ) : activeSubTab === 'colleges' ? (
          savedColleges.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {savedColleges.map((sc) => {
                const college = sc.college;
                return (
                  <div
                    key={sc.id}
                    className="glass-card rounded-2xl overflow-hidden group flex flex-col justify-between"
                  >
                    <div>
                      {/* Cover */}
                      <div className="relative h-32 bg-slate-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={college.coverImage}
                          alt={college.name}
                          className="w-full h-full object-cover opacity-80"
                        />
                        <button
                          onClick={() => handleRemoveCollege(college.id)}
                          className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/80 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-white/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Info */}
                      <div className="p-5 flex flex-col gap-2">
                        <h3 className="font-bold text-white text-base line-clamp-1 group-hover:text-indigo-300 transition-colors">
                          {college.name}
                        </h3>
                        <div className="flex items-center gap-1 text-slate-400 text-xs">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {college.rating} • {college.location}
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0 mt-auto flex items-center justify-between">
                      <div className="text-xs font-semibold text-slate-400">
                        ₹{(college.fees / 100000).toFixed(1)}L / yr
                      </div>
                      <Link
                        href={`/colleges/${college.slug}`}
                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                      >
                        View Details <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-card p-12 rounded-2xl text-center text-slate-400 text-sm">
              You haven't bookmarked any colleges yet. Explore the{' '}
              <Link href="/colleges" className="text-indigo-400 font-bold hover:underline">
                listings
              </Link>{' '}
              to save colleges.
            </div>
          )
        ) : savedComparisons.length > 0 ? (
          <div className="flex flex-col gap-4">
            {savedComparisons.map((comparison) => (
              <div
                key={comparison.id}
                className="glass-card p-6 rounded-2xl flex items-center justify-between gap-6 hover:border-indigo-500/20 transition-all"
              >
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-bold text-white text-base leading-tight">{comparison.name}</h3>
                  <div className="text-xs text-slate-500">
                    Saved on{' '}
                    {new Date(comparison.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleViewComparison(comparison.collegeIds)}
                    className="px-4 py-2 rounded-lg bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white text-indigo-400 text-xs font-bold transition-all cursor-pointer"
                  >
                    Load Compare
                  </button>
                  <button
                    onClick={() => handleDeleteComparison(comparison.id)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-red-500/30 hover:text-red-400 text-slate-400 transition-all cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 rounded-2xl text-center text-slate-400 text-sm">
            You haven't saved any comparisons yet. Go to the{' '}
            <Link href="/compare" className="text-indigo-400 font-bold hover:underline">
              Compare Tool
            </Link>{' '}
            to start saving.
          </div>
        )}
      </div>
    </div>
  );
}
