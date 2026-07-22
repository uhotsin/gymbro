<script>
  import { store, dayKey, sessionVolume, fmtKg, fmtDuration } from './store.js';

  // Aggregate sessions per day (reactive: updates when sessions are added/deleted)
  const agg = $derived.by(() => {
    const byDay = {};
    let maxVol = 0;
    let totalVolume = 0;
    for (const s of $store.sessions) {
      const v = s.volume ?? sessionVolume(s);
      const k = dayKey(s.startedAt);
      (byDay[k] ??= { volume: 0, sessions: [] });
      byDay[k].volume += v;
      byDay[k].sessions.push(s);
      if (byDay[k].volume > maxVol) maxVol = byDay[k].volume;
      totalVolume += v;
    }
    for (const k of Object.keys(byDay)) {
      byDay[k].sessions.sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1));
    }
    return { byDay, maxVol, totalVolume, activeDays: Object.keys(byDay).length };
  });

  const now = new Date();
  const todayKey = dayKey(now);
  let viewYear = $state(now.getFullYear());
  let viewMonth = $state(now.getMonth()); // 0-based
  let selected = $state(todayKey);

  const isCurrentMonth = $derived(
    viewYear === now.getFullYear() && viewMonth === now.getMonth()
  );

  const monthLabel = $derived(
    new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric'
    })
  );

  function level(vol) {
    if (!vol) return 0;
    const q = agg.maxVol > 0 ? vol / agg.maxVol : 0;
    return q <= 0.25 ? 1 : q <= 0.5 ? 2 : q <= 0.75 ? 3 : 4;
  }

  const cells = $derived.by(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const offset = (first.getDay() + 6) % 7; // week starts Monday
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const out = [];
    for (let i = 0; i < offset; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const key = dayKey(new Date(viewYear, viewMonth, d));
      out.push({ d, key, day: agg.byDay[key] ?? null, future: key > todayKey });
    }
    return out;
  });

  const selectedDay = $derived(agg.byDay[selected] ?? null);

  const selectedLabel = $derived(
    selected === todayKey
      ? 'Today'
      : new Date(selected + 'T00:00:00').toLocaleDateString(undefined, {
          weekday: 'short',
          day: 'numeric',
          month: 'short'
        })
  );

  function shiftMonth(dir) {
    const m = viewMonth + dir;
    viewMonth = (((m % 12) + 12) % 12);
    viewYear = viewYear + Math.floor(m / 12);
  }

  function fmtTime(iso) {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function removeSession(s) {
    if (confirm(`Delete "${s.splitName}" workout (${fmtKg(s.volume ?? sessionVolume(s))})?`)) {
      store.deleteSession(s.id);
    }
  }
</script>

<header class="top">
  <h1>Activity</h1>
</header>

<div class="stats">
  <div class="stat"><strong>{$store.sessions.length}</strong><span>workouts</span></div>
  <div class="stat"><strong>{fmtKg(agg.totalVolume)}</strong><span>total volume</span></div>
  <div class="stat"><strong>{agg.activeDays}</strong><span>active days</span></div>
</div>

{#if $store.sessions.length === 0}
  <p class="dim empty">No workouts logged yet. Finish a workout and it will show up here.</p>
{:else}
  <div class="cal">
    <div class="cal-head">
      <button class="nav" onclick={() => shiftMonth(-1)} aria-label="Previous month">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <span class="month">{monthLabel}</span>
      <button class="nav" onclick={() => shiftMonth(1)} disabled={isCurrentMonth} aria-label="Next month">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
    <div class="dow">
      {#each ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as d}
        <span>{d}</span>
      {/each}
    </div>
    <div class="grid">
      {#each cells as cell}
        {#if cell === null}
          <span class="blank"></span>
        {:else}
          <button
            class="day"
            class:today={cell.key === todayKey}
            class:selected={cell.key === selected}
            disabled={cell.future}
            onclick={() => (selected = cell.key)}
            aria-label={cell.key}
          >
            <span class="num">{cell.d}</span>
            <span class="dot l{level(cell.day?.volume ?? 0)}"></span>
          </button>
        {/if}
      {/each}
    </div>
  </div>

  <div class="day-detail">
    <h2>
      {selectedLabel}
      {#if selectedDay}
        <span class="day-total">· {fmtKg(selectedDay.volume)}</span>
      {/if}
    </h2>
    {#if selectedDay}
      {#each selectedDay.sessions as s (s.id)}
        <div class="session">
          <div class="s-info">
            <strong>{s.splitName}</strong>
            <span class="dim">{fmtTime(s.startedAt)} · {fmtDuration(s.durationSec ?? 0)}</span>
          </div>
          <span class="s-vol">{fmtKg(s.volume ?? sessionVolume(s))}</span>
          <button class="icon-btn danger" onclick={() => removeSession(s)} aria-label="Delete workout">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7zm3-4h6l1 2h4v2H4V5h4l1-2z" />
            </svg>
          </button>
        </div>
      {/each}
    {:else}
      <p class="dim rest">Rest day.</p>
    {/if}
  </div>
{/if}

<style>
  .top {
    padding: 8px 0 16px;
  }

  .top h1 {
    margin: 0;
    font-size: 28px;
    letter-spacing: -0.5px;
  }

  .stats {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
  }

  .stat {
    flex: 1;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .stat strong {
    font-size: 16px;
  }

  .stat span {
    font-size: 12px;
    color: var(--dim);
  }

  .empty {
    text-align: center;
    padding: 48px 0;
  }

  .cal {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
  }

  .cal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .month {
    font-weight: 700;
    font-size: 16px;
    text-transform: capitalize;
  }

  .nav {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    color: var(--dim);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nav:active {
    background: var(--card-2);
  }

  .nav:disabled {
    opacity: 0.3;
  }

  .nav svg {
    width: 20px;
    height: 20px;
  }

  .dow,
  .grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
  }

  .dow span {
    text-align: center;
    font-size: 11px;
    color: var(--dim);
    padding: 4px 0;
  }

  .day {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 7px 0 6px;
    border-radius: 12px;
    font-size: 15px;
    min-height: 44px;
  }

  .day:active {
    background: var(--card-2);
  }

  .day:disabled {
    opacity: 0.3;
  }

  .day.today .num {
    color: var(--accent);
    font-weight: 700;
  }

  .day.selected {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: transparent;
  }

  .dot.l1 { background: #0e4429; }
  .dot.l2 { background: #006d32; }
  .dot.l3 { background: #26a641; }
  .dot.l4 { background: #39d353; }

  .day-detail {
    margin-top: 18px;
  }

  .day-detail h2 {
    font-size: 14px;
    color: var(--dim);
    margin: 0 0 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .day-total {
    text-transform: none;
    color: var(--accent);
  }

  .session {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px 14px;
    margin-bottom: 8px;
  }

  .s-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .s-info .dim {
    font-size: 13px;
  }

  .s-vol {
    color: var(--accent);
    font-weight: 700;
    margin-left: auto;
  }

  .icon-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--dim);
    flex-shrink: 0;
  }

  .icon-btn:active {
    background: var(--card-2);
  }

  .icon-btn.danger {
    color: var(--danger);
  }

  .icon-btn svg {
    width: 19px;
    height: 19px;
  }

  .rest {
    margin: 0;
    font-size: 14px;
  }
</style>
