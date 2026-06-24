'use client';

import { useState } from 'react';
import { Search, Award, MapPin, IndianRupee, Star, AlertCircle, Compass } from 'lucide-react';
import Link from 'next/link';

interface Recommendation {
  id: string;
  college: {
    name: string;
    slug: string;
    location: string;
    coverImage: string;
    fees: number;
    rating: number;
  };
  course: string;
  cutoff: number;
  chance: number;
  status: 'Safe' | 'Good Match' | 'Reach' | 'Low Chance';
}

export default function CutoffPredictor() {
  const [exam, setExam] = useState('JEE Main');
  const [score, setScore] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [error, setError] = useState('');

  const exams = ['JEE Main', 'NEET', 'CAT', 'SAT'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResults(null);

    const val = parseFloat(score);
    if (!score || isNaN(val) || val <= 0) {
      setError('Please enter a valid rank/score');
      return;
    }

    // Custom validations
    if (exam === 'CAT' && val > 100) {
      setError('CAT Percentile cannot exceed 100');
      return;
    }
    if (exam === 'SAT' && (val < 400 || val > 1600)) {
      setError('SAT Score must be between 400 and 1600');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/predict?exam=${encodeURIComponent(exam)}&rank=${score}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.recommendations);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to fetch predictions');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Safe':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Good Match':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'Reach':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Award className="h-8 w-8 text-indigo-500" />
            Eligibility Cutoff Predictor
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Predict your admission probabilities based on standard exam cutoffs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form panel */}
        <div className="glass-card p-6 rounded-2xl h-fit">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <h2 className="font-bold text-white text-base">Enter Scores</h2>

            {error && (
              <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}

            {/* Select Exam */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Entrance Exam</label>
              <select
                value={exam}
                onChange={(e) => {
                  setExam(e.target.value);
                  setScore('');
                  setResults(null);
                  setError('');
                }}
                className="w-full px-3 py-2 text-sm rounded-lg glass-input cursor-pointer"
              >
                {exams.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>

            {/* Score/Rank input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {exam === 'JEE Main' || exam === 'NEET'
                  ? 'All India Rank (AIR)'
                  : exam === 'CAT'
                  ? 'CAT Percentile (e.g. 98.5)'
                  : 'SAT Score (out of 1600)'}
              </label>
              <input
                type="number"
                step={exam === 'CAT' ? '0.01' : '1'}
                placeholder={
                  exam === 'JEE Main' || exam === 'NEET'
                    ? 'e.g. 1500'
                    : exam === 'CAT'
                    ? 'e.g. 99.2'
                    : 'e.g. 1450'
                }
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg glass-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm rounded-lg shadow-md cursor-pointer transition-colors"
            >
              {loading ? 'Analyzing data...' : 'Predict Colleges'}
            </button>
          </form>
        </div>

        {/* Results panel */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {results !== null ? (
            results.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-white text-base">Recommended Institutions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {results.map((rec) => (
                    <div
                      key={rec.id}
                      className="glass-card rounded-xl overflow-hidden flex flex-col justify-between"
                    >
                      <div className="p-5 flex flex-col gap-3">
                        {/* Status Badge */}
                        <div className="flex justify-between items-start">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(rec.status)}`}>
                            {rec.status} ({rec.chance}% chance)
                          </span>
                          <span className="text-slate-500 text-xs">Cutoff: {rec.cutoff}</span>
                        </div>

                        {/* Title details */}
                        <div className="mt-1">
                          <h4 className="font-bold text-white text-base line-clamp-1">{rec.college.name}</h4>
                          <div className="text-xs text-indigo-400 font-semibold mt-0.5">{rec.course}</div>
                        </div>

                        <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                          <MapPin className="h-3 w-3" />
                          {rec.college.location}
                        </div>
                      </div>

                      {/* Footer actions */}
                      <div className="bg-slate-900/60 px-5 py-3 border-t border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-0.5 font-bold text-slate-200 text-xs">
                          <IndianRupee className="h-3.5 w-3.5" />
                          {rec.college.fees.toLocaleString('en-IN')} / yr
                        </div>
                        <Link
                          href={`/colleges/${rec.college.slug}`}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center gap-3 justify-center min-h-[300px]">
                <AlertCircle className="h-10 w-10 text-slate-500" />
                <h3 className="font-semibold text-base text-white">No Matching Colleges</h3>
                <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                  Your rank or score does not match the cutoffs in our database. Try checking a different exam or adjusting your scores.
                </p>
              </div>
            )
          ) : (
            // Idle/Helper panel
            <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center gap-4 justify-center min-h-[300px]">
              <Compass className="h-12 w-12 text-slate-500 animate-spin" style={{ animationDuration: '6s' }} />
              <div className="flex flex-col gap-1 max-w-sm">
                <h3 className="font-semibold text-base text-white">Eligibility Analysis</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Enter your performance score (JEE rank, NEET rank, CAT percentile, or SAT score) in the left panel to check which elite colleges are safe, reachable, or reach matches for your profile.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
