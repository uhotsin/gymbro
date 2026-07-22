<script>
  import { uid } from './store.js';

  let { split = null, onsave, oncancel } = $props();

  let name = $state(split?.name ?? '');
  let exercises = $state(split ? split.exercises.map((e) => ({ ...e })) : []);

  const valid = $derived(
    name.trim().length > 0 &&
      exercises.length > 0 &&
      exercises.every((e) => e.name.trim().length > 0)
  );

  function addExercise() {
    exercises.push({ id: uid(), name: '', sets: 3, reps: 10, kg: 0 });
  }

  function removeExercise(id) {
    exercises = exercises.filter((e) => e.id !== id);
  }

  function save() {
    if (!valid) return;
    onsave({
      id: split?.id,
      name: name.trim(),
      exercises: exercises.map((e) => ({
        id: e.id,
        name: e.name.trim(),
        sets: Math.max(1, Math.round(Number(e.sets)) || 1),
        reps: Math.max(0, Math.round(Number(e.reps)) || 0),
        kg: Math.max(0, Number(String(e.kg).replace(',', '.')) || 0)
      }))
    });
  }
</script>

<header class="top">
  <button class="icon-btn" onclick={oncancel} aria-label="Back">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  </button>
  <h1>{split ? 'Edit split' : 'New split'}</h1>
  <button class="save-top" onclick={save} disabled={!valid}>Save</button>
</header>

<label class="field">
  <span>Split name</span>
  <input type="text" bind:value={name} placeholder="e.g. Push day" />
</label>

<h2 class="section">Exercises</h2>

<div class="exercises">
  {#each exercises as ex (ex.id)}
    <div class="ex-card">
      <div class="ex-head">
        <input type="text" bind:value={ex.name} placeholder="Exercise name" />
        <button class="icon-btn danger" onclick={() => removeExercise(ex.id)} aria-label="Remove exercise">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div class="ex-nums">
        <label><span>Sets</span><input type="number" inputmode="numeric" min="1" bind:value={ex.sets} /></label>
        <label><span>Reps</span><input type="number" inputmode="numeric" min="0" bind:value={ex.reps} /></label>
        <label><span>Kg</span><input type="text" inputmode="decimal" bind:value={ex.kg} /></label>
      </div>
      <p class="hint">Kg = 0 for bodyweight exercises</p>
    </div>
  {/each}
</div>

<button class="add-ex" onclick={addExercise}>+ Add exercise</button>

<button class="save-bar" onclick={save} disabled={!valid}>
  Save split
</button>

<style>
  .top {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0 16px;
  }

  .top h1 {
    flex: 1;
    margin: 0;
    font-size: 20px;
  }

  .icon-btn {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--dim);
  }

  .icon-btn:active {
    background: var(--card-2);
  }

  .icon-btn svg {
    width: 22px;
    height: 22px;
  }

  .save-top {
    color: var(--accent);
    font-weight: 600;
    padding: 8px;
  }

  .save-top:disabled {
    color: var(--dim);
    opacity: 0.5;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 20px;
  }

  .field span,
  .ex-nums span {
    font-size: 13px;
    color: var(--dim);
  }

  .section {
    font-size: 15px;
    color: var(--dim);
    margin: 0 0 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .exercises {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ex-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
  }

  .ex-head {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .danger {
    color: var(--danger);
    flex-shrink: 0;
  }

  .ex-nums {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }

  .ex-nums label {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--dim);
    opacity: 0.8;
  }

  .add-ex {
    width: 100%;
    margin-top: 12px;
    padding: 14px;
    border: 1px dashed var(--border);
    border-radius: var(--radius);
    color: var(--accent);
    font-weight: 600;
  }

  .add-ex:active {
    background: var(--card);
  }

  .save-bar {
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
  }

  .save-bar:disabled {
    background: var(--card-2);
    color: var(--dim);
  }
</style>
