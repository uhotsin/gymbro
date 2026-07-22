<script>
  import { store, lastSessionFor, sessionVolume, uid, fmtDate, fmtDuration } from './store.js';

  let { split, onfinish, oncancel } = $props();

  const prev = lastSessionFor($store.sessions, split.id);
  const prevSets = {};
  if (prev) {
    for (const ex of prev.exercises) {
      prevSets[ex.name.trim().toLowerCase()] = ex.sets;
    }
  }

  const startedAt = new Date().toISOString();
  let elapsed = $state(0);
  let running = $state(true);
  let base = 0; // active seconds accumulated before the current running segment
  let segStart = Date.now();

  $effect(() => {
    if (!running) return;
    const iv = setInterval(
      () => (elapsed = base + Math.floor((Date.now() - segStart) / 1000)),
      1000
    );
    return () => clearInterval(iv);
  });

  function togglePause() {
    if (running) {
      base = base + Math.floor((Date.now() - segStart) / 1000);
      elapsed = base;
      running = false;
    } else {
      segStart = Date.now();
      running = true;
    }
  }

  let rows = $state(
    split.exercises.map((ex) => ({
      name: ex.name,
      planned: Math.max(1, Math.round(Number(ex.sets)) || 1),
      target: { reps: Number(ex.reps) || 0, kg: Number(ex.kg) || 0 },
      sets: Array.from({ length: Math.max(1, ex.sets) }, () => ({ reps: '', kg: '' }))
    }))
  );

  // Placeholders: previous session values win, split targets are the fallback.
  function placeholderFor(row, setIdx, field) {
    const prev = prevSets[row.name.trim().toLowerCase()]?.[setIdx]?.[field];
    if (prev !== null && prev !== undefined) return String(prev);
    return String(row.target[field] ?? '');
  }

  function effective(row, setIdx, field, typed) {
    return toNum(typed) ?? toNum(placeholderFor(row, setIdx, field)) ?? 0;
  }

  function addSet(row) {
    row.sets.push({ reps: '', kg: '' });
  }

  function removeSet(row) {
    if (row.sets.length > 1) row.sets.pop();
  }

  function toNum(v) {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }

  function finish() {
    const exercises = [];
    for (const row of rows) {
      const sets = [];
      row.sets.forEach((s, i) => {
        const reps = effective(row, i, 'reps', s.reps);
        const kg = effective(row, i, 'kg', s.kg);
        if (reps > 0 || kg > 0) sets.push({ reps, kg });
      });
      if (sets.length > 0) exercises.push({ name: row.name, sets });
    }
    if (exercises.length === 0) {
      alert('Log at least one set before finishing.');
      return;
    }
    const session = {
      id: uid(),
      splitId: split.id,
      splitName: split.name,
      startedAt,
      endedAt: new Date().toISOString(),
      durationSec: elapsed,
      exercises
    };
    session.volume = sessionVolume(session);
    onfinish(session);
  }

  function cancel() {
    if (confirm('Discard this workout?')) oncancel();
  }
</script>

<header class="top">
  <button class="icon-btn" onclick={cancel} aria-label="Cancel workout">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  </button>
  <div class="title">
    <h1>{split.name}</h1>
    <p class="timer" class:paused={!running}>
      {fmtDuration(elapsed)}{#if !running}<span class="paused-tag">paused</span>{/if}
    </p>
  </div>
  <button
    class="icon-btn pause"
    onclick={togglePause}
    aria-label={running ? 'Pause workout' : 'Resume workout'}
  >
    {#if running}
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
    {:else}
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
    {/if}
  </button>
</header>

{#if prev}
  <p class="prev-note">Placeholders show your last session · {fmtDate(prev.startedAt)}</p>
{/if}

<div class="exercises">
  {#each rows as row, ri (ri)}
    <section class="ex">
      <h2>{row.name}</h2>
      <p class="target">
        {row.planned} × {row.target.reps} reps{row.target.kg > 0 ? ` · ${row.target.kg} kg` : ''}
      </p>
      <div class="row head">
        <span>Set</span><span>Reps</span><span>Kg</span>
      </div>
      {#each row.sets as set, si (si)}
        <div class="row">
          <span class="set-num">{si + 1}</span>
          <input
            type="text"
            inputmode="numeric"
            bind:value={set.reps}
            placeholder={placeholderFor(row, si, 'reps')}
            aria-label="Set {si + 1} reps"
          />
          <input
            type="text"
            inputmode="decimal"
            bind:value={set.kg}
            placeholder={placeholderFor(row, si, 'kg')}
            aria-label="Set {si + 1} kg"
          />
        </div>
      {/each}
      <div class="set-actions">
        <button onclick={() => addSet(row)}>+ set</button>
        <button onclick={() => removeSet(row)} disabled={row.sets.length <= 1}>− set</button>
      </div>
    </section>
  {/each}
</div>

<button class="finish-bar" onclick={finish}>
  Finish · {fmtDuration(elapsed)}
</button>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0 12px;
  }

  .icon-btn {
    width: 38px;
    height: 38px;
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

  .icon-btn svg {
    width: 22px;
    height: 22px;
  }

  .title {
    flex: 1;
    min-width: 0;
  }

  .title h1 {
    margin: 0;
    font-size: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .timer {
    margin: 2px 0 0;
    font-size: 26px;
    font-weight: 700;
    color: var(--accent);
    font-variant-numeric: tabular-nums;
  }

  .timer.paused {
    color: var(--dim);
  }

  .paused-tag {
    margin-left: 8px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    background: var(--card-2);
    border-radius: 6px;
    padding: 3px 7px;
    vertical-align: middle;
  }

  .icon-btn.pause {
    color: var(--accent);
  }

  .prev-note {
    margin: 0 0 14px;
    font-size: 13px;
    color: var(--dim);
  }

  .exercises {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ex {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
  }

  .ex h2 {
    margin: 0 0 2px;
    font-size: 16px;
  }

  .target {
    margin: 0 0 10px;
    font-size: 13px;
    color: var(--dim);
  }

  .row {
    display: grid;
    grid-template-columns: 34px 1fr 1fr;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }

  .row.head {
    margin-bottom: 6px;
    font-size: 12px;
    color: var(--dim);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .set-num {
    text-align: center;
    color: var(--dim);
    font-weight: 700;
  }

  .set-actions {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }

  .set-actions button {
    flex: 1;
    padding: 8px;
    border-radius: 8px;
    background: var(--card-2);
    color: var(--dim);
    font-size: 13px;
  }

  .set-actions button:disabled {
    opacity: 0.4;
  }

  .finish-bar {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    max-width: 608px;
    margin: 0 auto;
    padding: 16px;
    border-radius: var(--radius);
    background: var(--accent);
    color: #06240f;
    font-weight: 700;
    font-size: 16px;
    font-variant-numeric: tabular-nums;
  }
</style>
