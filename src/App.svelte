<script>
  import { store, uid } from './lib/store.js';
  import HomeView from './lib/HomeView.svelte';
  import SplitEditor from './lib/SplitEditor.svelte';
  import WorkoutView from './lib/WorkoutView.svelte';
  import CalendarView from './lib/CalendarView.svelte';

  let route = $state({ view: 'home' });

  const goHome = () => (route = { view: 'home' });

  function saveSplit(data) {
    if (data.id) {
      store.updateSplit(data.id, data);
    } else {
      store.addSplit({ ...data, id: uid(), createdAt: new Date().toISOString() });
    }
    goHome();
  }

  function finishWorkout(session) {
    store.addSession(session);
    goHome();
  }
</script>

<main class="page">
  {#if route.view === 'home'}
    <HomeView
      onplay={(s) => (route = { view: 'workout', split: s })}
      onedit={(s) => (route = { view: 'edit', split: s })}
      onnew={() => (route = { view: 'edit', split: null })}
    />
  {:else if route.view === 'calendar'}
    <CalendarView />
  {:else if route.view === 'edit'}
    <SplitEditor split={route.split} onsave={saveSplit} oncancel={goHome} />
  {:else if route.view === 'workout'}
    <WorkoutView split={route.split} onfinish={finishWorkout} oncancel={goHome} />
  {/if}
</main>

{#if route.view === 'home' || route.view === 'calendar'}
  <nav class="tabbar">
    <button class:active={route.view === 'home'} onclick={goHome}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
      </svg>
      <span>Splits</span>
    </button>
    <button
      class:active={route.view === 'calendar'}
      onclick={() => (route = { view: 'calendar' })}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
      <span>Calendar</span>
    </button>
  </nav>
{/if}

<style>
  .tabbar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    max-width: 640px;
    margin: 0 auto;
    background: var(--card);
    border-top: 1px solid var(--border);
    padding-bottom: env(safe-area-inset-bottom);
  }

  .tabbar button {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 10px 0 8px;
    color: var(--dim);
    font-size: 12px;
  }

  .tabbar button.active {
    color: var(--accent);
  }

  .tabbar svg {
    width: 24px;
    height: 24px;
  }
</style>
