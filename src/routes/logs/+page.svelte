<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api';
  import SimpleText from '$lib/components/SimpleText.svelte';

  let logs: string[] = [];
  let loading = true;

  onMount(async () => {
    try {
        const logText = await api.getLogs(); // Suppose api.getLogs renvoie une string
        logs = logText ? logText.split('\n') : [];
    } finally {
        loading = false;
    }
  });
</script>

<div class="logs-page">
  <header>
      <button on:click={() => window.history.back()}>❮</button>
      <SimpleText type="bigTitle" text="Logs" />
      <div></div>
  </header>
  
  <div class="content">
      {#if loading}
        <div class="loader">Loading...</div>
      {:else}
        {#each logs as log}
            <div class="log-line">&gt; {log}</div>
        {/each}
      {/if}
  </div>
</div>

<style>
  .logs-page { background-color: var(--color-primary-dark); min-height: 100vh; color: white;}
  header { display: flex; justify-content: space-between; padding: 20px; align-items: center; height: 100px; }
  button { background: none; border: none; color: white; font-size: 24px; }
  .content { padding: 20px; font-family: monospace; }
  .log-line { margin-bottom: 5px; color: white; }
</style>