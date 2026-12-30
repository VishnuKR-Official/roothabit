import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Plus,
  ShoppingBasket,
  Sun,
  Trash2,
} from 'lucide-react';
import { DietBannerArt, PageHeroBanner } from '../components/visuals/VisualBanners';
import { useDashboard } from '../store/useDashboardStore';
import type { MealSlot } from '../types/chrono';

export function DietView() {
  const {
    state,
    currentLog,
    setMealStatus,
    setMealOption,
    addMealOption,
    deleteMealOption,
    adjustWater,
    toggleVitaminD,
    toggleGrocery,
    addGroceryItem,
    deleteGroceryItem,
  } = useDashboard();

  const [newOptionBySlot, setNewOptionBySlot] = useState<Record<string, string>>({});
  const [groceryName, setGroceryName] = useState('');
  const [groceryNote, setGroceryNote] = useState('');
  const [groceryCat, setGroceryCat] = useState<'bulk' | 'greens'>('bulk');

  const bulkItems = state.groceryItems.filter((g) => g.category === 'bulk');
  const greenItems = state.groceryItems.filter((g) => g.category === 'greens');

  const handleAddOption = (slotId: MealSlot['id']) => {
    const val = (newOptionBySlot[slotId] ?? '').trim();
    if (!val) return;
    addMealOption(slotId, val);
    setNewOptionBySlot((prev) => ({ ...prev, [slotId]: '' }));
  };

  const handleAddGrocery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groceryName.trim()) return;
    addGroceryItem({
      name: groceryName.trim(),
      category: groceryCat,
      note: groceryNote.trim() || 'Custom item',
    });
    setGroceryName('');
    setGroceryNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeroBanner
        badge="Nutrition · Budget Kerala Plan"
        title="Kerala Food & Diet Plan"
        subtitle="High-calorie breakfast · Light lunch · Pre-gym tea fuel · Very light 9:00 PM dinner"
        art={<DietBannerArt />}
        rightSlot={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 bg-black/40 backdrop-blur-md">
              <Droplets className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-medium">Water:</span>
              <button
                onClick={() => adjustWater(-1)}
                className="w-6 h-6 rounded border border-white/20 text-xs hover:bg-white/15 cursor-pointer"
              >
                -
              </button>
              <span className="font-mono text-sm font-bold w-6 text-center">
                {currentLog.waterGlasses}
              </span>
              <button
                onClick={() => adjustWater(1)}
                className="w-6 h-6 rounded border border-white/20 text-xs hover:bg-white/15 cursor-pointer"
              >
                +
              </button>
            </div>
            <button
              onClick={toggleVitaminD}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer whitespace-nowrap backdrop-blur-md ${
                currentLog.vitaminD
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/40'
                  : 'bg-black/40 text-zinc-100 border-white/15 hover:bg-white/15'
              }`}
            >
              <Sun className="w-4 h-4" />
              {currentLog.vitaminD ? 'Vit D Done ✓' : 'Vitamin D'}
            </button>
          </div>
        }
      />

      {/* 4 Meal Cards — responsive header prevents narrow wrapping */}
      <div className="grid xl:grid-cols-2 gap-4">
        {state.mealSlots.map((slot) => {
          const entry = currentLog.meals[slot.id] ?? {
            status: 'pending' as const,
            selectedOption: slot.options[0] ?? '',
          };
          return (
            <section
              key={slot.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {slot.timeLabel}
                    </span>
                    <h3 className="font-semibold text-sm whitespace-nowrap">{slot.label}</h3>
                  </div>
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mt-1">
                    Goal: {slot.goal}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {(['on-plan', 'swapped', 'pending'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setMealStatus(slot.id, status)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold capitalize border whitespace-nowrap cursor-pointer ${
                        entry.status === status
                          ? status === 'on-plan'
                            ? 'bg-emerald-500 text-white border-emerald-500'
                            : status === 'swapped'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-zinc-700 text-white border-zinc-700'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {status === 'on-plan' ? 'On-Plan' : status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                {slot.options.map((opt) => {
                  const selected = entry.selectedOption === opt;
                  return (
                    <div
                      key={opt}
                      className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 transition-colors ${
                        selected
                          ? 'border-emerald-500/40 bg-emerald-500/10 font-medium'
                          : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      <button
                        onClick={() => setMealOption(slot.id, opt)}
                        className="flex-1 flex items-start gap-2 text-left cursor-pointer"
                      >
                        {selected ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        )}
                        <span>{opt}</span>
                      </button>
                      <button
                        onClick={() => deleteMealOption(slot.id, opt)}
                        className="text-zinc-400 hover:text-rose-500 shrink-0 cursor-pointer"
                        title="Remove option"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  placeholder="Add custom meal option..."
                  value={newOptionBySlot[slot.id] ?? ''}
                  onChange={(e) =>
                    setNewOptionBySlot((prev) => ({
                      ...prev,
                      [slot.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddOption(slot.id);
                    }
                  }}
                  className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                />
                <button
                  onClick={() => handleAddOption(slot.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                <strong>Why it fits:</strong> {slot.whyItFits}
              </p>
            </section>
          );
        })}
      </div>

      {/* Money-Saving Bulk Staples */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShoppingBasket className="w-4 h-4 text-emerald-500" />
          <div>
            <h3 className="font-semibold text-sm">Monthly Bulk Staples &amp; Seasonal Greens</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Customize your monthly grocery list below.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddGrocery} className="grid sm:grid-cols-4 gap-2">
          <input
            type="text"
            placeholder="Grocery item..."
            value={groceryName}
            onChange={(e) => setGroceryName(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
          />
          <input
            type="text"
            placeholder="Short note..."
            value={groceryNote}
            onChange={(e) => setGroceryNote(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
          />
          <select
            value={groceryCat}
            onChange={(e) => setGroceryCat(e.target.value as 'bulk' | 'greens')}
            className="px-3 py-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
          >
            <option value="bulk">Bulk Staple</option>
            <option value="greens">Seasonal Greens</option>
          </select>
          <button
            type="submit"
            className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </form>

        <div className="grid md:grid-cols-2 gap-4">
          {[
            { title: 'Bulk Staples', list: bulkItems },
            { title: 'Seasonal Greens', list: greenItems },
          ].map((col) => (
            <div key={col.title} className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {col.title}
              </h4>
              {col.list.map((g) => {
                const checked = state.groceryCheckedIds.includes(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                  >
                    <button
                      onClick={() => toggleGrocery(g.id)}
                      className="flex-1 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-400 shrink-0" />
                      )}
                      <div className="text-xs">
                        <div className={checked ? 'line-through text-zinc-400' : 'font-medium'}>
                          {g.name}
                        </div>
                        <div className="text-[11px] text-zinc-500">{g.note}</div>
                      </div>
                    </button>
                    <button
                      onClick={() => deleteGroceryItem(g.id)}
                      className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
