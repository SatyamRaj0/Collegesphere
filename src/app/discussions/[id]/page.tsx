'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, Calendar, User, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface Answer {
  id: string;
  content: string;
  createdAt: string;
  user: { name: string };
}

interface Question {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  user: { name: string };
  college: { name: string; slug: string } | null;
}

export default function DiscussionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();

  // Data states
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [answerContent, setAnswerContent] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const fetchAnswers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/discussions/${id}/answers`);
      if (res.ok) {
        const data = await res.json();
        setQuestion(data.question);
        setAnswers(data.answers);
      }
    } catch (err) {
      console.error('Error fetching question thread:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAnswers();
  }, [fetchAnswers]);

  // Submit Answer
  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!answerContent.trim()) {
      setError('Please type your reply before submitting');
      return;
    }

    try {
      const res = await fetch(`/api/discussions/${id}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: answerContent.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        setAnswerContent('');
        // Reload replies
        fetchAnswers();
      } else {
        setError(data.error || 'Failed to post reply');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] flex-grow">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500" />
      </div>
    );
  }

  if (!question) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-white">Question Thread Not Found</h2>
        <p className="text-slate-400 mt-2">The discussion topic you are looking for does not exist.</p>
        <Link href="/discussions" className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Forums
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in flex flex-col gap-8 flex-grow">
      {/* Back to forum */}
      <Link
        href="/discussions"
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 transition-colors w-fit"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Forums
      </Link>

      {/* Main Question Display */}
      <div className="glass-card p-6 md:p-8 rounded-2xl flex flex-col gap-5 border-l-4 border-l-indigo-600">
        <div className="flex flex-col gap-2">
          {question.college && (
            <Link
              href={`/colleges/${question.college.slug}`}
              className="px-2.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/10 w-fit hover:bg-indigo-500/20 transition-colors"
            >
              {question.college.name.split(',')[0]}
            </Link>
          )}
          <h1 className="text-xl md:text-2xl font-bold text-white leading-tight mt-1">
            {question.title}
          </h1>
        </div>

        <p className="text-slate-300 text-sm md:text-base leading-relaxed whitespace-pre-line">
          {question.content}
        </p>

        <hr className="border-white/5" />

        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <User className="h-4 w-4 text-indigo-400" />
              Posted by {question.user.name}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-indigo-400" />
              {new Date(question.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          <div className="flex gap-1.5">
            {question.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 text-[10px] font-semibold text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-400" />
          Replies ({answers.length})
        </h2>

        {answers.length > 0 ? (
          <div className="flex flex-col gap-4 divide-y divide-white/5">
            {answers.map((answer) => (
              <div key={answer.id} className="pt-4 first:pt-0 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-300 text-xs">
                    {answer.user.name[0]}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-200">{answer.user.name}</div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(answer.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line pl-9">
                  {answer.content}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 rounded-xl text-center text-slate-400 text-sm">
            No replies yet. Be the first to answer this question.
          </div>
        )}
      </div>

      {/* Reply Submission Form */}
      <div className="mt-4">
        {user ? (
          <form onSubmit={handleSubmitAnswer} className="glass-card p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">Write Your Reply</h3>

            {error && (
              <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            {success && (
              <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4" /> Reply posted successfully!
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <textarea
                rows={4}
                placeholder="Share your answer, advice, or perspective..."
                value={answerContent}
                onChange={(e) => setAnswerContent(e.target.value)}
                className="glass-input p-3 rounded-lg text-sm w-full focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-fit px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-md cursor-pointer transition-colors self-end"
            >
              Post Reply
            </button>
          </form>
        ) : (
          <div className="glass-card p-6 rounded-2xl text-center flex flex-col gap-3 border border-white/5">
            <h3 className="font-bold text-white text-sm">Post a Reply</h3>
            <p className="text-xs text-slate-400">You need to log in to reply to student queries.</p>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs inline-block mx-auto w-fit"
            >
              Login to Reply
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
