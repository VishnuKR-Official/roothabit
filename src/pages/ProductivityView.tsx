import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Layers,
  Plus,
  TerminalSquare,
  Trash2,
} from 'lucide-react';
import {
  BlockCountdownTimer,
  SpeakingDrillTimer,
} from '../components/timers/FocusTimers';
import { DevBannerArt, PageHeroBanner } from '../components/visuals/VisualBanners';
import {
  KNOWLEDGE_HIERARCHY,
  LEARNING_STAGES,
  NINE_RULES,
} from '../data/seedData';
import { useDashboard } from '../store/useDashboardStore';

export function ProductivityView() {
  const {
    state,
    currentLog,
    toggleBlockItem,
    addProductivityBlock,
    deleteProductivityBlock,
    toggleSpeakingDrill,
    toggleProofTracker,
    addProofTrackerItem,
    deleteProofTrackerItem,
    updateVaultNote,
    updateDailyText,
  } = useDashboard();

  const [blockTitle, setBlockTitle] = useState('');
  const [blockMins, setBlockMins] = useState('45');
  const [blockDeliverable, setBlockDeliverable] = useState('');

  const [proofTitle, setProofTitle] = useState('');
  const [proofNote, setProofNote] = useState('');

  const totalMinutes = state.productivityBlocks.reduce(
    (sum, b) => sum + b.durationMinutes,
    0
  );
  const completedMinutes = state.productivityBlocks
    .filter((b) => currentLog.completedBlockIds.includes(b.id))
    .reduce((sum, b) => sum + b.durationMinutes, 0);

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    addProductivityBlock({
      title: blockTitle.trim(),
      durationMinutes: Math.max(5, Number(blockMins) || 30),
      stackAndOutput: 'Custom focus block',
      deliverable: blockDeliverable.trim() || 'Working output logged',
    });
    setBlockTitle('');
    setBlockDeliverable('');
  };

  const handleAddProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofTitle.trim()) return;
    addProofTrackerItem({
      title: proofTitle.trim(),
      category: 'projects',
      targetNote: proofNote.trim() || undefined,
    });
    setProofTitle('');
    setProofNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeroBanner
        badge={`Engineering · ${state.targetYear} Evolution`}
        title="Developer Evolution & Productivity Block"
        subtitle={`${(totalMinutes / 60).toFixed(1)}-hour execution plan · Primary: React / TS / Vite / Tailwind / SQL / Supabase / AI`}
        art={<DevBannerArt />}
        rightSlot={
          <div className="px-3.5 py-2 rounded-xl border border-violet-400/35 bg-violet-500/20 text-violet-200 text-xs font-semibold font-mono backdrop-blur-md">
            {(completedMinutes / 60).toFixed(1)}h / {(totalMinutes / 60).toFixed(1)}h done
          </div>
        }
      />

      {/* Productivity Blocks */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50/70 dark:bg-zinc-900">
          <TerminalSquare className="w-4 h-4 text-violet-500" />
          <h3 className="text-sm font-semibold">
            Daily Execution Plan ({state.productivityBlocks.length} Blocks)
          </h3>
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
          {state.productivityBlocks.map((block, idx) => {
            const checked = currentLog.completedBlockIds.includes(block.id);
            return (
              <div
                key={block.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <button
                  onClick={() => toggleBlockItem(block.id)}
                  className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? 'line-through text-zinc-400' : ''
                        }`}
                      >
                        {idx + 1}. {block.title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                        {block.durationMinutes} min
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {block.stackAndOutput}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      Deliverable: {block.deliverable}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <BlockCountdownTimer
                    durationMinutes={block.durationMinutes}
                    label={block.title}
                  />
                  <button
                    onClick={() => deleteProductivityBlock(block.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                    title="Delete block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAddBlock}
          className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 grid sm:grid-cols-4 gap-2"
        >
          <input
            type="text"
            placeholder="New block title..."
            value={blockTitle}
            onChange={(e) => setBlockTitle(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
          />
          <input
            type="number"
            min={5}
            max={240}
            placeholder="Minutes"
            value={blockMins}
            onChange={(e) => setBlockMins(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
          />
          <input
            type="text"
            placeholder="Deliverable..."
            value={blockDeliverable}
            onChange={(e) => setBlockDeliverable(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
          />
          <button
            type="submit"
            className="py-1.5 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Block
          </button>
        </form>
      </section>

      {/* 15-Minute Speaking Drill Timer */}
      <SpeakingDrillTimer
        completed={currentLog.speakingDrillDone}
        onToggleComplete={toggleSpeakingDrill}
      />

      {/* Execution & Proof Tracker */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm">
              {state.targetYear} Developer Execution &amp; Proof Tracker
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Customizable long-term milestone checklist.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-emerald-500">
            {state.proofTrackerCompletedIds.length}/{state.proofTrackerItems.length}
          </span>
        </div>

        <form onSubmit={handleAddProof} className="grid sm:grid-cols-4 gap-2">
          <input
            type="text"
            placeholder="Add milestone..."
            value={proofTitle}
            onChange={(e) => setProofTitle(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Target note..."
            value={proofNote}
            onChange={(e) => setProofNote(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Milestone
          </button>
        </form>

        <div className="grid md:grid-cols-2 gap-2">
          {state.proofTrackerItems.map((item) => {
            const checked = state.proofTrackerCompletedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-3 rounded-lg border flex items-start gap-2.5 transition-colors ${
                  checked
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-violet-500/40'
                }`}
              >
                <button
                  onClick={() => toggleProofTracker(item.id)}
                  className="flex-1 flex items-start gap-2.5 text-left cursor-pointer"
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs">
                    <div className={checked ? 'line-through text-zinc-400' : 'font-medium'}>
                      {item.title}
                    </div>
                    {item.targetNote && (
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        {item.targetNote}
                      </div>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => deleteProofTrackerItem(item.id)}
                  className="text-zinc-400 hover:text-rose-500 cursor-pointer shrink-0"
                  title="Delete milestone"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editable Vault for the 4 Instagram Links */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-500" />
          <div>
            <h3 className="font-semibold text-sm">Reading &amp; Watch-List Vault (Instagram Links)</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Paste the book titles, AI-assisted book topic, and watch-list takeaways for your 4 saved links.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          {state.vaultItems.map((vault) => (
            <div
              key={vault.id}
              className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold">{vault.label}</span>
                  <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                    {vault.code}
                  </span>
                </div>
                <a
                  href={vault.urlHint}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-sky-500 hover:underline flex items-center gap-1"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {vault.purpose}
              </p>
              <textarea
                rows={3}
                value={vault.notes}
                onChange={(e) => updateVaultNote(vault.id, e.target.value)}
                placeholder="Paste titles, key notes, or action items..."
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Learning Engine & 9 Rules */}
      <section className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-500" />
            <h3 className="font-semibold text-sm">
              6-Stage Learning Engine (20% / 60% / 20%)
            </h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {LEARNING_STAGES.map((st) => (
              <div
                key={st.step}
                className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs"
              >
                <div className="font-semibold">
                  {st.step}. {st.name}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {st.desc}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
              7-Level Knowledge Hierarchy
            </div>
            <div className="flex flex-wrap gap-1.5">
              {KNOWLEDGE_HIERARCHY.map((lvl) => (
                <span
                  key={lvl}
                  className="text-[11px] px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                >
                  {lvl}
                </span>
              ))}
            </div>
          </div>
          <textarea
            rows={2}
            value={currentLog.learningNote}
            onChange={(e) => updateDailyText('learningNote', e.target.value)}
            placeholder="Today's quick architecture / debugging / spaced-recall note..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3">
          <h3 className="font-semibold text-sm">9 Rules Never to Break</h3>
          <ol className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
            {NINE_RULES.map((rule, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800"
              >
                <span className="font-mono text-[11px] font-bold text-emerald-500 shrink-0">
                  0{idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
