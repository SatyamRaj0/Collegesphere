'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Search, GitCompare, IndianRupee, Star, X, Check, Save, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface CollegeCompact {
  id: string;
  name: string;
  slug: string;
  location: string;
  fees: number;
  rating: number;
  establishedYear: number;
  studentFacultyRatio: string;
  placements: Array<{ avgPackage: number; highestPackage: number; topRecruiters: string[] }>;
}

function CompareCollegesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  // All colleges list for dropdown selections
  const [allColleges, setAllColleges] = useState<CollegeCompact[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected colleges for comparison (up to 3)
  const [selectedColleges, setSelectedColleges] = useState<(CollegeCompact | null)[]>([null, null, null]);

  // Dropdown search inputs
  const [searchQueries, setSearchQueries] = useState<string[]>(['', '', '']);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  // Save comparison states
  const [comparisonName, setComparisonName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Fetch all colleges compact
  useEffect(() => {
    async function loadColleges() {
      try {
        setLoading(true);
        const res = await fetch('/api/colleges?limit=30');
        if (res.ok) {
          const data = await res.json();
          setAllColleges(data.colleges);

          // Check if there are query parameters 'ids' to pre-load
          const idsQuery = searchParams.get('ids');
          if (idsQuery) {
            const idsList = idsQuery.split(',').slice(0, 3);
            const loadedSlots = [null, null, null] as (CollegeCompact | null)[];
            
            idsList.forEach((id, idx) => {
              const matched = data.colleges.find((c: CollegeCompact) => c.id === id);
              if (matched) {
                loadedSlots[idx] = matched;
              }
            });
            setSelectedColleges(loadedSlots);
          }
        }
      } catch (err) {
        console.error('Error loading colleges for compare:', err);
      } finally {
        setLoading(false);
      }
    }
    loadColleges();
  }, [searchParams]);

  // Filter colleges for dropdowns
  const getFilteredColleges = (index: number) => {
    const query = searchQueries[index].toLowerCase();
    // Exclude colleges already selected in other slots
    const selectedIds = selectedColleges.filter(Boolean).map((c) => c!.id);
    return allColleges.filter(
      (c) =>
        c.name.toLowerCase().includes(query) &&
        !selectedIds.includes(c.id)
    );
  };

  // Add college to slot
  const handleSelectCollege = (index: number, college: CollegeCompact) => {
    const updated = [...selectedColleges];
    updated[index] = college;
    setSelectedColleges(updated);

    const updatedQueries = [...searchQueries];
    updatedQueries[index] = '';
    setSearchQueries(updatedQueries);

    setActiveDropdown(null);
    setSaveSuccess(false);
    setSaveError('');
  };

  // Remove college from slot
  const handleRemoveCollege = (index: number) => {
    const updated = [...selectedColleges];
    updated[index] = null;
    setSelectedColleges(updated);
    setSaveSuccess(false);
    setSaveError('');
  };

  // Save this comparison
  const handleSaveComparison = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess(false);

    if (!comparisonName.trim()) {
      setSaveError('Please enter a comparison name');
      return;
    }

    const collegeIds = selectedColleges.filter(Boolean).map((c) => c!.id);
    if (collegeIds.length < 2) {
      setSaveError('Please select at least 2 colleges to compare before saving');
      return;
    }

    try {
      const res = await fetch('/api/user/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_comparison',
          name: comparisonName.trim(),
          collegeIds,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSaveSuccess(true);
        setComparisonName('');
      } else {
        setSaveError(data.error || 'Failed to save comparison');
      }
    } catch (err) {
      setSaveError('Something went wrong. Please try again.');
    }
  };

  // Helper to determine the "best" in a list of numbers (lower fees is better, higher pkg/rating is better)
  const getBestMetric = (
    metricExtractor: (c: CollegeCompact) => number,
    comparisonType: 'higher' | 'lower'
  ) => {
    const active = selectedColleges.filter(Boolean) as CollegeCompact[];
    if (active.length < 2) return null;

    const values = active.map(metricExtractor);
    const bestValue =
      comparisonType === 'higher' ? Math.max(...values) : Math.min(...values);

    // Only return if it's not all equal
    const allEqual = values.every((v) => v === values[0]);
    return allEqual ? null : bestValue;
  };

  // Extractors
  const bestRating = getBestMetric((c) => c.rating, 'higher');
  const bestFees = getBestMetric((c) => c.fees, 'lower');
  const bestAvgPkg = getBestMetric((c) => c.placements?.[0]?.avgPackage || 0, 'higher');
  const bestMaxPkg = getBestMetric((c) => c.placements?.[0]?.highestPackage || 0, 'higher');

  const activeCount = selectedColleges.filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <GitCompare className="h-8 w-8 text-indigo-500" />
            Compare Colleges
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Compare packages, ratings, location, and fees of 2-3 colleges side-by-side.
          </p>
        </div>
      </div>

      {/* Comparison Grid Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {selectedColleges.map((slot, index) => (
          <div key={index} className="glass-card p-6 rounded-2xl relative min-h-48 flex flex-col justify-between border-dashed border-white/20">
            {slot ? (
              // College is selected
              <div className="flex flex-col gap-4 flex-grow">
                <button
                  onClick={() => handleRemoveCollege(index)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900 border border-white/10 hover:border-red-500 hover:text-red-400 transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex flex-col gap-2 pt-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-[10px] font-semibold border border-indigo-500/10 w-fit">
                    Institution {index + 1}
                  </span>
                  <h3 className="font-bold text-lg text-white leading-tight mt-1 line-clamp-1">{slot.name}</h3>
                  <p className="text-slate-400 text-xs">{slot.location}</p>
                </div>
                <Link
                  href={`/colleges/${slot.slug}`}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 mt-auto flex items-center gap-1"
                >
                  View Details <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              // Empty slot search dropdown
              <div className="flex flex-col gap-4 justify-center items-center h-full min-h-[140px] relative">
                <div className="text-center">
                  <div className="text-sm font-semibold text-slate-300">Select College {index + 1}</div>
                  <p className="text-slate-500 text-xs mt-1">Search and pick college to compare</p>
                </div>

                <div className="w-full relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Type college name..."
                      value={searchQueries[index]}
                      onFocus={() => setActiveDropdown(index)}
                      onChange={(e) => {
                        const updated = [...searchQueries];
                        updated[index] = e.target.value;
                        setSearchQueries(updated);
                        setActiveDropdown(index);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg glass-input"
                    />
                  </div>

                  {/* Dropdown options */}
                  {activeDropdown === index && (
                    <div className="absolute top-full left-0 right-0 mt-2 z-20 max-h-48 overflow-y-auto glass-card rounded-lg border border-indigo-500/25 bg-slate-950 p-1 flex flex-col gap-0.5 shadow-2xl">
                      {loading ? (
                        <div className="p-3 text-xs text-slate-400 text-center">Loading colleges...</div>
                      ) : getFilteredColleges(index).length > 0 ? (
                        getFilteredColleges(index).map((college) => (
                          <button
                            key={college.id}
                            onClick={() => handleSelectCollege(index, college)}
                            className="w-full text-left px-3 py-2 rounded text-xs font-semibold text-slate-200 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                          >
                            {college.name}
                          </button>
                        ))
                      ) : (
                        <div className="p-3 text-xs text-slate-400 text-center">No colleges found</div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Comparison Matrix Table */}
      {activeCount >= 2 ? (
        <div className="flex flex-col gap-8">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300 min-w-[700px]">
                <thead className="bg-slate-900/60 border-b border-white/5 text-slate-400 font-semibold uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 w-1/4">Metric</th>
                    {selectedColleges.map((slot, idx) => (
                      <th key={idx} className="px-6 py-4 w-1/4">
                        {slot ? slot.name.split(',')[0] : `Slot ${idx + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {/* Rating */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Overall Rating</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      const isBest = bestRating !== null && slot.rating === bestRating;
                      return (
                        <td key={idx} className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 font-bold ${isBest ? 'text-amber-400 font-extrabold' : 'text-slate-200'}`}>
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                            {slot.rating}
                            {isBest && <span className="text-[10px] ml-1 text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">Best</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Fees */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Annual Course Fees</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      const isBest = bestFees !== null && slot.fees === bestFees;
                      return (
                        <td key={idx} className="px-6 py-4">
                          <span className={`inline-flex items-center gap-0.5 font-bold ${isBest ? 'text-emerald-400 font-extrabold' : 'text-slate-200'}`}>
                            <IndianRupee className="h-3.5 w-3.5" />
                            {slot.fees.toLocaleString('en-IN')}
                            {isBest && <span className="text-[10px] ml-2 text-emerald-400 font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded border border-emerald-400/20">Lowest</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Average Package */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Average Placement Package</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      const pkg = slot.placements?.[0]?.avgPackage;
                      if (!pkg) return <td key={idx} className="px-6 py-4 text-slate-500">N/A</td>;
                      const isBest = bestAvgPkg !== null && pkg === bestAvgPkg;
                      return (
                        <td key={idx} className="px-6 py-4">
                          <span className={`font-bold ${isBest ? 'text-emerald-400 font-extrabold' : 'text-slate-200'}`}>
                            ₹{pkg} LPA
                            {isBest && <span className="text-[10px] ml-2 text-emerald-400 font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded border border-emerald-400/20">Highest</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Highest Package */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Highest Placement Package</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      const pkg = slot.placements?.[0]?.highestPackage;
                      if (!pkg) return <td key={idx} className="px-6 py-4 text-slate-500">N/A</td>;
                      const isBest = bestMaxPkg !== null && pkg === bestMaxPkg;
                      return (
                        <td key={idx} className="px-6 py-4">
                          <span className={`font-bold ${isBest ? 'text-indigo-400 font-extrabold' : 'text-slate-200'}`}>
                            ₹{pkg} LPA
                            {isBest && <span className="text-[10px] ml-2 text-indigo-400 font-bold bg-indigo-400/10 px-1.5 py-0.5 rounded border border-indigo-400/20">Highest</span>}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Location */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Location</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      return <td key={idx} className="px-6 py-4 text-slate-200 font-semibold">{slot.location}</td>;
                    })}
                  </tr>

                  {/* Established Year */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Established Year</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      return <td key={idx} className="px-6 py-4 text-slate-200 font-semibold">{slot.establishedYear}</td>;
                    })}
                  </tr>

                  {/* Student-Faculty Ratio */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Student-Faculty Ratio</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      return <td key={idx} className="px-6 py-4 text-slate-200 font-semibold">{slot.studentFacultyRatio}</td>;
                    })}
                  </tr>

                  {/* Top Recruiters */}
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">Top Recruiters</td>
                    {selectedColleges.map((slot, idx) => {
                      if (!slot) return <td key={idx} className="px-6 py-4 text-slate-500">—</td>;
                      const recruiters = slot.placements?.[0]?.topRecruiters || [];
                      return (
                        <td key={idx} className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {recruiters.slice(0, 4).map((r, i) => (
                              <span key={i} className="text-[10px] font-semibold bg-slate-900 border border-white/5 px-1.5 py-0.5 rounded text-slate-400">
                                {r}
                              </span>
                            ))}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Save Comparison Form */}
          <div className="glass-card p-6 rounded-2xl max-w-xl mx-auto w-full">
            {user ? (
              <form onSubmit={handleSaveComparison} className="flex flex-col gap-4">
                <h3 className="font-bold text-white text-base">Save Comparison List</h3>
                <p className="text-slate-400 text-xs">
                  Save this selection of colleges to quickly pull them up from your profile later.
                </p>
                {saveError && (
                  <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
                    {saveError}
                  </div>
                )}
                {saveSuccess && (
                  <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> Comparison saved to profile!
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Top Engineering Colleges"
                    value={comparisonName}
                    onChange={(e) => setComparisonName(e.target.value)}
                    className="flex-grow glass-input px-3 py-2 text-sm rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
                  >
                    <Save className="h-4 w-4" />
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-2 flex flex-col gap-3">
                <h3 className="font-bold text-white text-sm">Save This Comparison</h3>
                <p className="text-xs text-slate-400">You need to log in to bookmark comparisons.</p>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs inline-block mx-auto w-fit"
                >
                  Login to Save
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Instructions state
        <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center gap-4 justify-center min-h-[300px]">
          <GitCompare className="h-12 w-12 text-slate-500 animate-bounce" />
          <div className="flex flex-col gap-1 max-w-sm">
            <h3 className="font-semibold text-lg text-white">Choose Colleges to Compare</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Add at least 2 colleges into the cards above to see a detailed comparative overview of fees, packages, and ratings.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompareColleges() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500" />
      </div>
    }>
      <CompareCollegesContent />
    </Suspense>
  );
}
