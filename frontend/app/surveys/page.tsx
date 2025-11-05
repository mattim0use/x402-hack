'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Navbar } from '@/components/Navbar';
import { EarningsCounter } from '@/components/EarningsCounter';
import { useActivityTracker } from '@/hooks/useActivityTracker';

interface Survey {
  id: string;
  title: string;
  description: string;
  reward: string;
  questions: Array<{
    question: string;
    type: 'text' | 'multiple_choice' | 'rating';
    options?: string[];
  }>;
  project_name: string;
  ticker: string;
  logo_url?: string;
  current_responses: number;
  max_responses?: number;
}

export default function SurveysPage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useActivityTracker({ activityType: 'browse_surveys' });

  useEffect(() => {
    if (!connected) {
      router.push('/');
      return;
    }

    fetchSurveys();
  }, [connected, router]);

  const fetchSurveys = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/surveys`);
      setSurveys(response.data);
    } catch (error) {
      console.error('Error fetching surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSurvey = async () => {
    if (!publicKey || !selectedSurvey || submitting) return;

    // Validate all questions answered
    const allAnswered = selectedSurvey.questions.every((_, index) => responses[index]);
    if (!allAnswered) {
      alert('Please answer all questions');
      return;
    }

    setSubmitting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.post(
        `${API_URL}/api/surveys/${selectedSurvey.id}/respond`,
        {
          walletAddress: publicKey.toString(),
          responses: Object.values(responses),
        }
      );

      alert(`Survey completed! You earned $${response.data.reward} USDC`);
      setSelectedSurvey(null);
      setResponses({});
      fetchSurveys(); // Refresh list
    } catch (error: any) {
      console.error('Error submitting survey:', error);
      if (error.response?.status === 400) {
        alert('You already completed this survey');
      } else if (error.response?.status === 429) {
        alert('Survey limit reached for today');
      } else {
        alert('Failed to submit survey. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <EarningsCounter />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Surveys</h1>
          <p className="text-white/70">
            Share your insights and earn $0.10-$0.50 per survey
          </p>
        </div>

        {/* Surveys Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.map((survey) => (
            <div
              key={survey.id}
              onClick={() => setSelectedSurvey(survey)}
              className="bg-dark/50 backdrop-blur p-6 rounded-xl border border-primary/20 card-hover cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{survey.title}</h3>
                  <div className="text-sm text-white/60 mb-2">
                    by {survey.project_name} ({survey.ticker})
                  </div>
                </div>
                <div className="bg-secondary/20 text-secondary font-bold px-3 py-1 rounded-lg text-sm whitespace-nowrap">
                  ${parseFloat(survey.reward).toFixed(2)}
                </div>
              </div>

              <p className="text-white/70 text-sm mb-4 line-clamp-2">
                {survey.description}
              </p>

              <div className="flex items-center justify-between text-sm">
                <div className="text-white/50">
                  📋 {survey.questions.length} questions
                </div>
                <div className="text-white/50">
                  {survey.current_responses}
                  {survey.max_responses && `/${survey.max_responses}`} responses
                </div>
              </div>

              <button className="mt-4 w-full btn-primary py-2 text-sm">
                Take Survey →
              </button>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {surveys.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-2xl font-bold mb-2">No Surveys Available</h3>
            <p className="text-white/60">
              Check back later for new surveys from projects
            </p>
          </div>
        )}
      </div>

      {/* Survey Modal */}
      {selectedSurvey && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedSurvey(null)}
        >
          <div
            className="bg-dark border border-primary/30 rounded-2xl max-w-2xl w-full my-8 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2">{selectedSurvey.title}</h2>
                <div className="text-sm text-white/60">
                  {selectedSurvey.project_name} • {selectedSurvey.questions.length} questions
                </div>
              </div>
              <button
                onClick={() => setSelectedSurvey(null)}
                className="text-white/60 hover:text-white text-2xl ml-4"
              >
                ✕
              </button>
            </div>

            <div className="mb-6 p-4 bg-secondary/10 border border-secondary/30 rounded-lg">
              <div className="text-secondary font-bold text-xl">
                Earn ${parseFloat(selectedSurvey.reward).toFixed(2)} USDC
              </div>
              <div className="text-white/60 text-sm">
                Upon completion
              </div>
            </div>

            {/* Questions */}
            <div className="space-y-6 mb-8">
              {selectedSurvey.questions.map((question, index) => (
                <div key={index} className="space-y-2">
                  <label className="block font-medium">
                    {index + 1}. {question.question}
                  </label>

                  {question.type === 'text' && (
                    <textarea
                      value={responses[index] || ''}
                      onChange={(e) =>
                        setResponses({ ...responses, [index]: e.target.value })
                      }
                      className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                      rows={3}
                      placeholder="Your answer..."
                    />
                  )}

                  {question.type === 'multiple_choice' && question.options && (
                    <div className="space-y-2">
                      {question.options.map((option) => (
                        <label
                          key={option}
                          className="flex items-center space-x-3 cursor-pointer p-3 bg-darker rounded-lg hover:bg-dark transition-colors"
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value={option}
                            checked={responses[index] === option}
                            onChange={(e) =>
                              setResponses({ ...responses, [index]: e.target.value })
                            }
                            className="text-primary focus:ring-primary"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {question.type === 'rating' && (
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          onClick={() =>
                            setResponses({ ...responses, [index]: rating.toString() })
                          }
                          className={`w-12 h-12 rounded-lg font-bold transition-all ${
                            responses[index] === rating.toString()
                              ? 'bg-primary text-white'
                              : 'bg-darker text-white/60 hover:bg-dark'
                          }`}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmitSurvey}
              disabled={submitting}
              className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Survey'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

