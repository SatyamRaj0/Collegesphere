'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, Calendar, Tag, ChevronRight, User, PlusCircle, AlertCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface Question {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  user: { name: string };
  college: { name: string; slug: string } | null;
  _count: { answers: number };
}

interface CollegeOption {
  id: string;
  name: string;
}

export default function DiscussionForum() {
  const { user } = useAuth();

  // Questions Data State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Colleges option list (for associated college dropdown)
  const [colleges, setColleges] = useState<CollegeOption[]>([]);

  // Ask Question Form state
  const [showAskForm, setShowAskForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Tags list for sidebar filter
  const [allTags, setAllTags] = useState<string[]>([]);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const url = selectedTag
        ? `/api/discussions?tag=${encodeURIComponent(selectedTag)}`
        : '/api/discussions';

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions);

        // Aggregate tags
        const tagsSet = new Set<string>();
        data.questions.forEach((q: Question) => {
          q.tags.forEach((t) => tagsSet.add(t));
        });
        setAllTags(Array.from(tagsSet).slice(0, 10));
      }
    } catch (err) {
      console.error('Error fetching discussions:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedTag]);

  // Fetch colleges list
  useEffect(() => {
    async function loadColleges() {
      try {
        const res = await fetch('/api/colleges?limit=30');
        if (res.ok) {
          const data = await res.json();
          setColleges(data.colleges);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadColleges();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Submit Question
  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    if (!title.trim() || !content.trim()) {
      setFormError('Please enter a question title and body description');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          tags: parsedTags,
          collegeId: collegeId || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setFormSuccess(true);
        setTitle('');
        setContent('');
        setTagsInput('');
        setCollegeId('');
        // Reload questions list
        fetchQuestions();
        // Hide form after 1s
        setTimeout(() => {
          setShowAskForm(false);
          setFormSuccess(false);
        }, 1000);
      } else {
        setFormError(data.error || 'Failed to submit question');
      }
    } catch (err) {
      setFormError('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <MessageSquare className="h-8 w-8 text-indigo-500" />
            Discussion Forum
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Browse QA threads or ask questions to senior students and verified alumni.
          </p>
        </div>

        <button
          onClick={() => {
            if (!user) {
              alert('Please log in to ask questions');
              return;
            }
            setShowAskForm(!showAskForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:shadow-lg hover:shadow-indigo-600/20"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          Ask a Question
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left tags sidebar */}
        <div className="glass-card p-6 rounded-2xl h-fit">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider mb-4">Trending Tags</h3>
          <div className="flex flex-wrap lg:flex-col gap-2">
            <button
              onClick={() => setSelectedTag(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                selectedTag === null ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              All Discussions
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                  selectedTag === tag ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Forum thread listing */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Ask question form container */}
          {showAskForm && (
            <div className="glass-card p-6 rounded-2xl border border-indigo-500/20">
              <form onSubmit={handleAskQuestion} className="flex flex-col gap-4">
                <h3 className="font-bold text-white text-base">New Question Details</h3>

                {formError && (
                  <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" /> {formError}
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
                    Question posted successfully! Redirecting...
                  </div>
                )}

                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Question Title</label>
                  <input
                    type="text"
                    placeholder="e.g. How difficult is the syllabus for first year engineering at IIT Bombay?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="glass-input px-3 py-2.5 rounded-lg text-sm"
                  />
                </div>

                {/* Body Content */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Body Description</label>
                  <textarea
                    rows={5}
                    placeholder="Provide details about your query..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="glass-input p-3 rounded-lg text-sm w-full"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tags */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase">Tags (comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. IIT Bombay, CSE, Syllabus"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      className="glass-input px-3 py-2.5 rounded-lg text-sm"
                    />
                  </div>

                  {/* College association */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase">Associated College (Optional)</label>
                    <select
                      value={collegeId}
                      onChange={(e) => setCollegeId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg glass-input cursor-pointer"
                    >
                      <option value="">None</option>
                      {colleges.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name.split(',')[0]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAskForm(false)}
                    className="px-4 py-2 border border-white/10 hover:bg-white/5 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Post Question
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of discussions */}
          {loading ? (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((id) => (
                <div key={id} className="glass-card p-6 rounded-2xl h-36 animate-pulse flex flex-col gap-4">
                  <div className="h-6 w-3/4 bg-slate-900 rounded" />
                  <div className="h-4 w-1/2 bg-slate-900 rounded" />
                </div>
              ))}
            </div>
          ) : questions.length > 0 ? (
            <div className="flex flex-col gap-4">
              {questions.map((q) => (
                <Link
                  key={q.id}
                  href={`/discussions/${q.id}`}
                  className="glass-card p-6 rounded-2xl group flex flex-col gap-3 relative"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-bold text-white group-hover:text-indigo-300 transition-colors text-base line-clamp-1">
                        {q.title}
                      </h3>
                      {q.college && (
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-[10px] font-semibold border border-indigo-500/10 w-fit">
                          {q.college.name.split(',')[0]}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900 border border-white/5 text-center min-w-16">
                      <span className="text-white font-bold text-base leading-none">{q._count.answers}</span>
                      <span className="text-[9px] uppercase font-bold text-slate-500 mt-1">Replies</span>
                    </div>
                  </div>

                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                    {q.content}
                  </p>

                  <hr className="border-white/5" />

                  <div className="flex flex-wrap justify-between items-center gap-4">
                    {/* User & Date info */}
                    <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-indigo-400" />
                        {q.user.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                        {new Date(q.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="flex gap-1.5">
                      {q.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-[9px] font-semibold text-slate-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center gap-3 justify-center min-h-[300px]">
              <MessageSquare className="h-10 w-10 text-slate-500" />
              <h3 className="font-semibold text-base text-white">No Discussions Found</h3>
              <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                No threads are matching this tag. Ask a question to start a new discussion.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
