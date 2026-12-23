import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  BookOpen,
  Sparkles,
  Download,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const RESOURCE_LIBRARY = [
  {
    id: 'res-1',
    title: 'Foundational Phonics & Sound Cards',
    category: 'Foundational Stage (Nursery, LKG, UKG)',
    format: 'Printable Activity Cards (PDF)',
    description: 'Bilingual Hindi-English tactile alphabet flashcards for early phonemic awareness and sound blending.',
    downloadFilename: 'HUHC-Foundational-Phonics-Cards.pdf',
  },
  {
    id: 'res-2',
    title: 'Zero-Borrowing Remedial Practice Sheet',
    category: 'Mathematics (Class 2 to 5)',
    format: 'Drill Worksheet (PDF)',
    description: 'Specially calibrated subtraction problems targeting borrowing across zeros (e.g. 504 - 168) with place-value grids.',
    downloadFilename: 'HUHC-Zero-Borrowing-Remedial.pdf',
  },
  {
    id: 'res-3',
    title: 'UP Board Science Hindi-English Glossary',
    category: 'Science (Class 6 to 10)',
    format: 'Reference Handbook (PDF)',
    description: 'Standard terminology cross-reference between Hindi medium UP Board textbooks and English scientific terms.',
    downloadFilename: 'HUHC-UPBoard-Science-Glossary.pdf',
  },
  {
    id: 'res-4',
    title: 'Kinesthetic Math Games & Manipulatives Guide',
    category: 'General Pedagogy',
    format: 'Volunteer Guide (PDF)',
    description: '15 low-cost classroom games using bottle caps, stones, and paper strips to teach fractions, counting, and multiplication.',
    downloadFilename: 'HUHC-Volunteer-Manipulatives-Guide.pdf',
  },
];

export default function ToolsPage() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'announcements' | 'gk' | 'resources' | 'ai_assistant'>('announcements');

  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [announcementFormData, setAnnouncementFormData] = useState({
    title: '',
    content: '',
    priority: 'NORMAL',
    targetRole: 'ALL',
    expiryDays: 7,
  });

  const [todayGK, setTodayGK] = useState<any>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const [aiTopicInput, setAiTopicInput] = useState('');
  const [aiGradeInput, setAiGradeInput] = useState('CLASS_3');
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  async function fetchInitialData() {
    try {
      const [annRes, gkRes] = await Promise.all([
        apiFetch('/api/announcements'),
        apiFetch('/api/gk'),
      ]);

      if (annRes.ok) {
        const a = await annRes.json();
        setAnnouncements(a.announcements || []);
      }

      if (gkRes.ok) {
        const g = await gkRes.json();
        setTodayGK(g.todayQuestion);
      }
    } catch (err) {
      console.error('Error loading tools data:', err);
    }
  }

  async function handleBroadcastAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setActionMessage(null);
    try {
      const res = await apiFetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcementFormData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post announcement');

      setActionMessage({
        type: 'success',
        text: `Announcement successfully broadcast! Notified ${data.notifiedCount} active members.`,
      });
      setIsBroadcastModalOpen(false);
      setAnnouncementFormData({
        title: '',
        content: '',
        priority: 'NORMAL',
        targetRole: 'ALL',
        expiryDays: 7,
      });

      const refreshed = await apiFetch('/api/announcements');
      if (refreshed.ok) {
        const d = await refreshed.json();
        setAnnouncements(d.announcements || []);
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message });
    }
  }

  function handleAiQuickExplainer(e: React.FormEvent) {
    e.preventDefault();
    if (!aiTopicInput.trim()) return;

    setAiLoading(true);
    setTimeout(() => {
      setAiResponse({
        analogy: `Imagine you have a box of 10 delicious rotis. To share with 2 friends equally, how many does each person receive?`,
        threeStepPlan: [
          `Step 1: Concrete Representation — Give student 10 counters (or draw 10 circles in their notebook).`,
          `Step 2: Hands-on Partitioning — Have the student physically deal 1 counter to each person until none remain.`,
          `Step 3: Abstract Notation — Connect the physical action to the mathematical symbol: 10 ÷ 2 = 5 each.`,
        ],
        commonMisconception: `Students often confuse the dividend with the divisor. Always verify by multiplying back (5 × 2 = 10).`,
      });
      setAiLoading(false);
    }, 600);
  }

  function handleDownloadResource(filename: string, title: string) {
    const content = `HUHC ASPIRE EDUCATIONAL RESOURCE LIBRARY\nTitle: ${title}\nGenerated for HUHC Teaching Sessions\n\nContent Outline & Teaching Guide\n================================\n1. Introduction & Learning Objective\n2. Manipulative Setup & Materials Needed\n3. Hands-on Classroom Activity\n4. Diagnostic Check Questions\n5. Homework & Continuity Follow-Up\n\n(C) 2026 HUHC - Help Us to Help the Child`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const isClubHead = currentUser?.role === 'CLUB_HEAD';

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <Megaphone className="w-3 h-3 text-amber-700" />
                <span>Operations & Pedagogical Utilities</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Pedagogical Tools, Notices & Resources
              </h1>
              <p className="text-sm text-stone-600 mt-1 max-w-2xl">
                Stay updated with club announcements, warm up cohorts with Daily GK, download structured remedial worksheets, and generate instant pedagogical analogies.
              </p>
            </div>

            {isClubHead && (
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsBroadcastModalOpen(true)}
                icon={<Megaphone className="w-4 h-4" />}
              >
                Broadcast Announcement
              </Button>
            )}
          </div>
        </div>

        {actionMessage && (
          <div
            className={`p-3.5 rounded-lg flex items-center justify-between border text-xs ${
              actionMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200/80 text-emerald-800'
                : 'bg-rose-50 border-rose-200/80 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {actionMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              )}
              <span>{actionMessage.text}</span>
            </div>
            <button
              onClick={() => setActionMessage(null)}
              className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 hover:text-stone-800 ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex border-b border-stone-200 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('announcements')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'announcements'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            Administrative Notices ({announcements.length})
          </button>
          <button
            onClick={() => setActiveTab('gk')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'gk'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Daily General Knowledge (GK)
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'resources'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Resource Library ({RESOURCE_LIBRARY.length})
          </button>
          <button
            onClick={() => setActiveTab('ai_assistant')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'ai_assistant'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            AI Teaching Explainer
          </button>
        </div>

        {activeTab === 'announcements' && (
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <EmptyState
                icon={<Megaphone className="w-7 h-7 text-stone-400" />}
                title="No Active Announcements"
                description="Club Heads can post notices regarding meetings, curriculum milestones, or schedule updates."
              />
            ) : (
              announcements.map((ann) => (
                <div
                  key={ann.id}
                  className={`p-5 rounded-lg border shadow-sm transition-colors ${
                    ann.priority === 'URGENT'
                      ? 'border-rose-200 bg-rose-50/20'
                      : ann.priority === 'HIGH'
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-stone-200/80 bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-stone-900 text-sm sm:text-base">{ann.title}</h3>
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          ann.priority === 'URGENT'
                            ? 'bg-rose-50 text-rose-800 border border-rose-200/80'
                            : ann.priority === 'HIGH'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                            : 'bg-stone-100 text-stone-700 border border-stone-200'
                        }`}
                      >
                        {ann.priority}
                      </span>
                      <Badge variant="outline" size="sm">
                        Audience: {ann.targetRole}
                      </Badge>
                    </div>

                    <span className="text-[11px] text-stone-400 font-mono whitespace-nowrap">
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">
                    {ann.content}
                  </p>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-400 font-mono">
                    <span>Posted by: {ann.authorUser?.fullName || 'Club Head'}</span>
                    {ann.expiresAt && <span>Expires on {new Date(ann.expiresAt).toLocaleDateString()}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'gk' && todayGK && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="p-6 md:p-8 border border-stone-200/80 bg-white rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="outline" size="sm">
                  {todayGK.category}
                </Badge>
                <span className="text-xs font-mono text-stone-500">Target: {todayGK.gradeLevel}</span>
              </div>

              <span className="text-xs uppercase font-semibold text-stone-500 tracking-wider block mb-1">
                Warm-up Question of the Day
              </span>
              <h2 className="text-lg md:text-xl font-serif font-bold text-stone-900 mb-4">
                {todayGK.question}
              </h2>

              <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-lg text-xs text-stone-700 mb-6 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold text-stone-900">Volunteer Tutor Hint:</strong> {todayGK.hint}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {todayGK.options.map((option: string) => {
                  const isSelected = selectedOption === option;
                  const isCorrect = showAnswer && option === todayGK.correctAnswer;
                  const isWrong = showAnswer && isSelected && option !== todayGK.correctAnswer;

                  return (
                    <button
                      key={option}
                      disabled={showAnswer}
                      onClick={() => setSelectedOption(option)}
                      className={`p-3.5 rounded-lg border text-left font-medium text-xs sm:text-sm transition-colors ${
                        isCorrect
                          ? 'border-emerald-500 bg-emerald-50/60 text-emerald-950 font-semibold'
                          : isWrong
                          ? 'border-rose-400 bg-rose-50/60 text-rose-950'
                          : isSelected
                          ? 'border-stone-800 bg-stone-50 text-stone-900 font-semibold'
                          : 'border-stone-200 bg-white hover:border-stone-300 text-stone-800'
                      }`}
                    >
                      {option}
                      {isCorrect && ' ✓'}
                      {isWrong && ' ✗'}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-stone-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowAnswer(false);
                    setSelectedOption(null);
                  }}
                >
                  Reset Question
                </Button>

                <Button variant="primary" size="sm" onClick={() => setShowAnswer(true)}>
                  {showAnswer ? 'Answer Revealed' : 'Reveal Correct Answer'}
                </Button>
              </div>

              {showAnswer && (
                <div className="mt-6 pt-6 border-t border-stone-200 space-y-3">
                  <div className="p-4 bg-stone-50 border border-stone-200/80 rounded-lg text-xs text-stone-800">
                    <span className="font-semibold uppercase tracking-wider block text-stone-900 mb-1">
                      Did You Know?
                    </span>
                    <p className="leading-relaxed">{todayGK.didYouKnow}</p>
                  </div>

                  <div className="p-4 bg-stone-50 border border-stone-200/80 rounded-lg text-xs text-stone-800">
                    <span className="font-semibold uppercase tracking-wider block text-stone-900 mb-1">
                      Volunteer Classroom Discussion Prompt
                    </span>
                    <p className="leading-relaxed">{todayGK.discussionPrompt}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RESOURCE_LIBRARY.map((res) => (
                <div
                  key={res.id}
                  className="p-5 border border-stone-200/80 bg-white rounded-lg shadow-sm flex flex-col justify-between hover:border-stone-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" size="sm">
                        {res.category}
                      </Badge>
                      <span className="text-[11px] text-stone-400 font-mono">{res.format}</span>
                    </div>

                    <h3 className="font-semibold text-stone-900 text-sm mb-1">{res.title}</h3>
                    <p className="text-xs text-stone-600 leading-relaxed mb-4">{res.description}</p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-400 font-mono">{res.downloadFilename}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadResource(res.downloadFilename, res.title)}
                      className="text-xs"
                      icon={<Download className="w-3.5 h-3.5" />}
                    >
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ai_assistant' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="p-6 border border-stone-200/80 bg-white rounded-lg shadow-sm">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-stone-900">AI Pedagogical Concept Explainer</h3>
                <p className="text-xs text-stone-500">
                  Stuck on how to explain an abstract topic? Generate a concrete real-world analogy and 3-step active learning plan.
                </p>
              </div>

              <form onSubmit={handleAiQuickExplainer} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Concept or Friction Point to Teach *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Division as equal grouping; Borrowing across zero"
                      value={aiTopicInput}
                      onChange={(e) => setAiTopicInput(e.target.value)}
                      className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                      Target Class
                    </label>
                    <select
                      value={aiGradeInput}
                      onChange={(e) => setAiGradeInput(e.target.value)}
                      className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    >
                      <option value="NURSERY">Foundational (Nursery-UKG)</option>
                      <option value="CLASS_2">Class 1 - 2</option>
                      <option value="CLASS_4">Class 3 - 5</option>
                      <option value="CLASS_7">Class 6 - 8</option>
                      <option value="CLASS_10">Class 9 - 10</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={aiLoading}
                    icon={<Sparkles className="w-3.5 h-3.5" />}
                  >
                    Generate Teaching Explainer
                  </Button>
                </div>
              </form>

              {aiResponse && (
                <div className="mt-6 pt-6 border-t border-stone-200 space-y-4 text-xs">
                  <div className="p-4 bg-stone-50 border border-stone-200/80 rounded-lg">
                    <span className="font-semibold uppercase tracking-wider block text-stone-800 mb-1">
                      Concrete Real-World Analogy:
                    </span>
                    <p className="text-stone-700 leading-relaxed text-xs sm:text-sm">{aiResponse.analogy}</p>
                  </div>

                  <div className="space-y-2">
                    <span className="font-semibold uppercase tracking-wider block text-stone-700">
                      3-Step Active Classroom Sequence:
                    </span>
                    {aiResponse.threeStepPlan.map((step: string, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-stone-200 bg-white flex items-start gap-2.5"
                      >
                        <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 font-semibold text-[11px] flex items-center justify-center shrink-0 border border-stone-200 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-stone-700 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-lg text-amber-900 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-semibold">Common Misconception to Guard Against:</strong>
                      <span>{aiResponse.commonMisconception}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <Modal
          isOpen={isBroadcastModalOpen}
          onClose={() => setIsBroadcastModalOpen(false)}
          title="Broadcast Club Notice"
          description="Send operational notification to volunteers and club coordinators."
          maxWidth="md"
        >
          <form onSubmit={handleBroadcastAnnouncement} className="space-y-3 pt-1">
            <Input
              label="Notice Title *"
              placeholder="e.g. Schedule Change for Wednesday Math Cohort"
              required
              value={announcementFormData.title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAnnouncementFormData({ ...announcementFormData, title: e.target.value })
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Priority Level
                </label>
                <select
                  value={announcementFormData.priority}
                  onChange={(e) => setAnnouncementFormData({ ...announcementFormData, priority: e.target.value })}
                  className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High Priority</option>
                  <option value="URGENT">Urgent Alert</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Target Audience
                </label>
                <select
                  value={announcementFormData.targetRole}
                  onChange={(e) => setAnnouncementFormData({ ...announcementFormData, targetRole: e.target.value })}
                  className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  <option value="ALL">Everyone</option>
                  <option value="VOLUNTEER">Volunteers Only</option>
                  <option value="CLUB_HEAD">Club Heads Only</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Notice Message *
              </label>
              <textarea
                required
                rows={4}
                placeholder="Details of the announcement..."
                value={announcementFormData.content}
                onChange={(e) => setAnnouncementFormData({ ...announcementFormData, content: e.target.value })}
                className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsBroadcastModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Broadcast Notice
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
