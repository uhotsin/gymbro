<script>
  import { store, lastSessionFor, sessionVolume, fmtDate, fmtKg } from './store.js';

  let { onplay, onedit, onnew } = $props();

  function removeSplit(split) {
    if (confirm(`Delete "${split.name}"? Logged sessions stay in your history.`)) {
      store.deleteSplit(split.id);
    }
  }
</script>

<header class="top">
  <h1>GymBro</h1>
</header>

{#if $store.splits.length === 0}
  <div class="empty">
    <p>No splits yet.</p>
    <p class="dim">Tap + to build your first split.</p>
  </div>
{:else}
  <ul class="cards">
    {#each $store.splits as split (split.id)}
      {@const last = lastSessionFor($store.sessions, split.id)}
      <li class="card">
        <button class="play" onclick={() => onplay(split)} aria-label="Start {split.name}">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
        </button>
        <div class="info">
          <h2>{split.name}</h2>
          <p class="meta dim">
            {split.exercises.length} exercise{split.exercises.length === 1 ? '' : 's'}
          </p>
          {#if last}
            <p class="meta">
              Last: {fmtDate(last.startedAt)} · {fmtKg(last.volume ?? sessionVolume(last))}
            </p>
          {:else}
            <p class="meta dim">Never trained</p>
          {/if}
        </div>
        <div class="row-actions">
          <button class="icon-btn" onclick={() => onedit(split)} aria-label="Edit {split.name}">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
              />
            </svg>
          </button>
          <button
            class="icon-btn danger"
            onclick={() => removeSplit(split)}
            aria-label="Delete {split.name}"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7zm3-4h6l1 2h4v2H4V5h4l1-2z" />
            </svg>
          </button>
        </div>
      </li>
    {/each}
  </ul>
{/if}

<button class="fab" onclick={onnew} aria-label="New split">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
</button>

<style>
  .top {
    padding: 8px 0 16px;
  }

  .top h1 {
    margin: 0;
    font-size: 28px;
    letter-spacing: -0.5px;
  }

  .empty {
    text-align: center;
    padding: 64px 0;
    font-size: 17px;
  }

  .cards {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .card {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 14px;
  }

  .play {
    flex-shrink: 0;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: var(--accent-dark);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .play:active {
    transform: scale(0.94);
  }

  .play svg {
    width: 26px;
    height: 26px;
    margin-left: 2px;
  }

  .info {
    flex: 1;
    min-width: 0;
  }

  .info h2 {
    margin: 0 0 4px;
    font-size: 17px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta {
    margin: 2px 0;
    font-size: 13px;
  }

  .row-actions {
    display: flex;
    flex-direction: column;
    gap: 4px;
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

  .icon-btn.danger {
    color: var(--danger);
  }

  .icon-btn svg {
    width: 20px;
    height: 20px;
  }

  .fab {
    position: fixed;
    right: max(16px, calc(50% - 320px + 16px));
    bottom: calc(76px + env(safe-area-inset-bottom));
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--accent);
    color: #06240f;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  }

  .fab:active {
    transform: scale(0.94);
  }

  .fab svg {
    width: 26px;
    height: 26px;
  }
</style>
