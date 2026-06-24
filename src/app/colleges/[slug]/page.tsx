'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MapPin, Star, Calendar, Users, Building, ShieldCheck, IndianRupee, MessageSquare, PlusCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Course {
  id: string;
  name: string;
  degree: string;
  stream: string;
  duration: string;
  annualFees: number;
}

interface Placement {
  id: string;
  year: number;
  avgPackage: number;
  highestPackage: number;
  placementRate: number;
  topRecruiters: string[];
}

interface Review {
  id: string;
  rating: number;
  academicsRating: number;
  infrastructureRating: number;
  placementRating: number;
  socialLifeRating: number;
  comment: string;
  createdAt: string;
  user: { name: string };
}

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
  courses: Course[];
  placements: Placement[];
  reviews: Review[];
}

export default function CollegeDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { user } = useAuth();

  // College Data State
  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'placements' | 'reviews'>('overview');

  // Bookmark State
  const [isSaved, setIsSaved] = useState(false);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [acadRating, setAcadRating] = useState(5);
  const [infraRating, setInfraRating] = useState(5);
  const [placeRating, setPlaceRating] = useState(5);
  const [socialRating, setSocialRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Fetch College Detail
  const fetchCollegeDetails = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/colleges/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setCollege(data.college);
      }
    } catch (err) {
      console.error('Error fetching college details:', err);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  // Check if college is bookmarked
  const checkBookmarkStatus = useCallback(async () => {
    if (!user || !college) return;
    try {
      const res = await fetch('/api/user/saved');
      if (res.ok) {
        const data = await res.json();
        const saved = data.savedColleges.some(
          (sc: any) => sc.collegeId === college.id
        );
        setIsSaved(saved);
      }
    } catch (err) {
      console.error('Error checking bookmark:', err);
    }
  }, [user, college]);

  useEffect(() => {
    fetchCollegeDetails();
  }, [fetchCollegeDetails]);

  useEffect(() => {
    if (college) {
      checkBookmarkStatus();
    }
  }, [college, checkBookmarkStatus]);

  // Toggle Bookmark
  const handleToggleBookmark = async () => {
    if (!user) {
      alert('Please log in to save colleges');
      return;
    }

    try {
      if (isSaved) {
        const res = await fetch(`/api/user/saved?action=unsave_college&collegeId=${college?.id}`, {
          method: 'DELETE',
        });
        if (res.ok) setIsSaved(false);
      } else {
        const res = await fetch('/api/user/saved', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'save_college', collegeId: college?.id }),
        });
        if (res.ok) setIsSaved(true);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!comment.trim()) {
      setReviewError('Please provide review comments');
      return;
    }

    try {
      const res = await fetch(`/api/colleges/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          academicsRating: acadRating,
          infrastructureRating: infraRating,
          placementRating: placeRating,
          socialLifeRating: socialRating,
          comment,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setReviewSuccess(true);
        setComment('');
        // Reload details to get recalculated rating & new review
        fetchCollegeDetails();
      } else {
        setReviewError(data.error || 'Failed to submit review');
      }
    } catch (err) {
      setReviewError('Something went wrong. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] flex-grow">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500" />
      </div>
    );
  }

  if (!college) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-white">College Not Found</h2>
        <p className="text-slate-400 mt-2">The institution you are looking for does not exist in our database.</p>
        <Link href="/colleges" className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Colleges
        </Link>
      </div>
    );
  }

  const latestPlacement = college.placements?.[0];

  return (
    <div className="flex flex-col gap-8 pb-16 animate-fade-in">
      {/* College Banner & Header */}
      <div className="relative w-full h-80 md:h-[400px] bg-slate-900 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={college.coverImage}
          alt={college.name}
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        
        {/* Absolute details overlay */}
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-white p-2 shadow-lg flex items-center justify-center overflow-hidden flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={college.logoImage}
                alt={`${college.name} Logo`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="px-2 py-0.5 rounded bg-indigo-600/90 text-xs font-semibold text-white w-fit">
                {college.type} Institute
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
                {college.name}
              </h1>
              <div className="flex items-center gap-1.5 text-slate-300 text-sm">
                <MapPin className="h-4 w-4 text-slate-400" />
                {college.location}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Rating Box */}
            <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-white/10 backdrop-blur-md">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              <span className="text-lg font-bold text-white">{college.rating}</span>
              <span className="text-slate-500 text-xs mt-0.5">/5</span>
            </div>

            {/* Save Button */}
            <button
              onClick={handleToggleBookmark}
              className={`flex-1 md:flex-initial px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border cursor-pointer ${
                isSaved
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
              }`}
            >
              {isSaved ? 'Saved' : 'Save College'}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="flex border-b border-white/10 overflow-x-auto gap-2">
          {(['overview', 'courses', 'placements', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 border-b-2 text-sm font-semibold transition-all capitalize whitespace-nowrap cursor-pointer ${
                activeTab === tab
                  ? 'border-indigo-500 text-white bg-indigo-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'placements' ? 'Placements & Packages' : tab === 'courses' ? 'Courses & Fees' : tab}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="py-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Description */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="glass-card p-8 rounded-2xl">
                  <h2 className="text-xl font-bold text-white mb-4">About Institution</h2>
                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                    {college.description}
                  </p>
                </div>

                {latestPlacement && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="glass-card p-5 rounded-xl text-center">
                      <div className="text-slate-400 text-xs font-semibold">Average Package (2025)</div>
                      <div className="text-xl font-extrabold text-emerald-400 mt-1">₹{latestPlacement.avgPackage} LPA</div>
                    </div>
                    <div className="glass-card p-5 rounded-xl text-center">
                      <div className="text-slate-400 text-xs font-semibold">Highest Package (2025)</div>
                      <div className="text-xl font-extrabold text-indigo-400 mt-1">₹{latestPlacement.highestPackage} LPA</div>
                    </div>
                    <div className="glass-card p-5 rounded-xl text-center">
                      <div className="text-slate-400 text-xs font-semibold">Placement Rate</div>
                      <div className="text-xl font-extrabold text-blue-400 mt-1">{latestPlacement.placementRate}%</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Stats Sidebar */}
              <div className="flex flex-col gap-6">
                <div className="glass-card p-6 rounded-2xl flex flex-col gap-4">
                  <h3 className="font-bold text-white text-base">Key Highlights</h3>
                  <div className="flex flex-col gap-3 text-sm">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                      <div>
                        <div className="text-slate-400 text-xs">Established Year</div>
                        <div className="font-medium text-slate-200">{college.establishedYear}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                      <div>
                        <div className="text-slate-400 text-xs">Student-Faculty Ratio</div>
                        <div className="font-medium text-slate-200">{college.studentFacultyRatio}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Building className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                      <div>
                        <div className="text-slate-400 text-xs">Ownership Type</div>
                        <div className="font-medium text-slate-200">{college.type} (Deemed Public)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                      <div>
                        <div className="text-slate-400 text-xs">Exams Accepted</div>
                        <div className="font-medium text-slate-200">
                          {college.courses.map((c) => c.stream === 'Engineering' ? 'JEE Main' : c.stream === 'Medical' ? 'NEET' : c.stream === 'Management' ? 'CAT' : 'SAT').filter((v, i, a) => a.indexOf(v) === i).join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900/60 text-slate-400 text-xs uppercase font-semibold border-b border-white/5">
                    <tr>
                      <th className="px-6 py-4">Course Name</th>
                      <th className="px-6 py-4">Degree</th>
                      <th className="px-6 py-4">Stream</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4 text-right">Annual Fees</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {college.courses.map((course) => (
                      <tr key={course.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">{course.name}</td>
                        <td className="px-6 py-4">{course.degree}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-xs font-medium border border-indigo-500/10">
                            {course.stream}
                          </span>
                        </td>
                        <td className="px-6 py-4">{course.duration}</td>
                        <td className="px-6 py-4 text-right font-semibold text-slate-200">
                          <span className="flex items-center justify-end gap-0.5">
                            <IndianRupee className="h-3.5 w-3.5" />
                            {course.annualFees.toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'placements' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Package stats */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="glass-card p-6 rounded-2xl">
                  <h2 className="text-lg font-bold text-white mb-4">Placement Statistics (Yearwise)</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-300">
                      <thead className="bg-slate-900/60 border-b border-white/5 text-xs text-slate-400 font-semibold uppercase">
                        <tr>
                          <th className="px-6 py-3">Year</th>
                          <th className="px-6 py-3">Average Salary</th>
                          <th className="px-6 py-3">Highest Salary</th>
                          <th className="px-6 py-3">Placement Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {college.placements.map((p) => (
                          <tr key={p.id}>
                            <td className="px-6 py-4 text-white font-bold">{p.year}</td>
                            <td className="px-6 py-4 text-emerald-400 font-semibold">₹{p.avgPackage} LPA</td>
                            <td className="px-6 py-4 text-indigo-400 font-semibold">₹{p.highestPackage} LPA</td>
                            <td className="px-6 py-4">{p.placementRate}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Recruiters List */}
              <div className="glass-card p-6 rounded-2xl h-fit">
                <h3 className="font-bold text-white text-base mb-4">Top Recruiters</h3>
                <div className="flex flex-wrap gap-2.5">
                  {college.placements[0]?.topRecruiters.map((recruiter, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300"
                    >
                      {recruiter}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Reviews Listing */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  {college.reviews && college.reviews.length > 0 ? (
                    college.reviews.map((review) => (
                      <div key={review.id} className="glass-card p-6 rounded-2xl flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                              {review.user?.name?.[0] || 'U'}
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white">{review.user?.name}</div>
                              <div className="text-xs text-slate-500">
                                {new Date(review.createdAt).toLocaleDateString('en-IN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 border border-white/10 text-xs font-bold text-amber-400">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {review.rating}
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed italic">
                          "{review.comment}"
                        </p>
                        <div className="grid grid-cols-4 gap-2 pt-2 text-[10px] uppercase font-semibold text-slate-500">
                          <div>Acad: <span className="text-indigo-400 font-bold">{review.academicsRating}</span></div>
                          <div>Infra: <span className="text-indigo-400 font-bold">{review.infrastructureRating}</span></div>
                          <div>Place: <span className="text-indigo-400 font-bold">{review.placementRating}</span></div>
                          <div>Social: <span className="text-indigo-400 font-bold">{review.socialLifeRating}</span></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="glass-card p-8 rounded-2xl text-center text-slate-400 text-sm">
                      No reviews submitted yet. Be the first to review!
                    </div>
                  )}
                </div>
              </div>

              {/* Review Form Sidebar */}
              <div className="flex flex-col gap-6">
                {user ? (
                  <form onSubmit={handleSubmitReview} className="glass-card p-6 rounded-2xl flex flex-col gap-4">
                    <h3 className="font-bold text-white text-base">Write a Review</h3>

                    {reviewError && (
                      <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
                        {reviewError}
                      </div>
                    )}
                    {reviewSuccess && (
                      <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center gap-1.5">
                        <CheckCircle className="h-4 w-4" /> Review submitted successfully!
                      </div>
                    )}

                    {/* Overall Rating */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 flex justify-between">
                        <span>Overall Rating</span>
                        <span className="text-amber-400 font-bold">{rating}★</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.5"
                        value={rating}
                        onChange={(e) => setRating(parseFloat(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                      />
                    </div>

                    {/* Academics */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 flex justify-between">
                        <span>Academics & Faculty</span>
                        <span className="text-indigo-300 font-bold">{acadRating}★</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={acadRating}
                        onChange={(e) => setAcadRating(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                      />
                    </div>

                    {/* Infrastructure */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 flex justify-between">
                        <span>Infrastructure & Campus</span>
                        <span className="text-indigo-300 font-bold">{infraRating}★</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={infraRating}
                        onChange={(e) => setInfraRating(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                      />
                    </div>

                    {/* Placements */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 flex justify-between">
                        <span>Placements Opportunity</span>
                        <span className="text-indigo-300 font-bold">{placeRating}★</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={placeRating}
                        onChange={(e) => setPlaceRating(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                      />
                    </div>

                    {/* Social Life */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 flex justify-between">
                        <span>Social & Hostel Life</span>
                        <span className="text-indigo-300 font-bold">{socialRating}★</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="1"
                        value={socialRating}
                        onChange={(e) => setSocialRating(parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                      />
                    </div>

                    {/* Comments */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-400">Comments</label>
                      <textarea
                        rows={4}
                        placeholder="Share your experience about this college..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="glass-input p-3 rounded-lg text-sm w-full focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg shadow-md cursor-pointer transition-colors"
                    >
                      Submit Review
                    </button>
                  </form>
                ) : (
                  <div className="glass-card p-6 rounded-2xl text-center flex flex-col gap-4 border border-white/5">
                    <h3 className="font-bold text-white text-base">Write a Review</h3>
                    <p className="text-sm text-slate-400">
                      You need to be logged in to submit reviews and rate this college.
                    </p>
                    <Link
                      href="/login"
                      className="py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
                    >
                      Login Now
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
