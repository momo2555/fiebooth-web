<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api } from '$lib/api';
  import SimpleText from '$lib/components/SimpleText.svelte';
  import Icon from '$lib/components/Icon.svelte';
  import { icons } from '$lib/icons';

  let logs: string[] = [];
  let loading = true;
  let terminalContainer: HTMLDivElement;

  onMount(async () => {
    try {
        const logText = await api.getLogs();
        logs = logText ? logText.split('\n').filter(l => l.trim() !== '') : [];
        
        loading = false; // On arrête le chargement avant de scroller

        // Double sécurité pour le scroll
        await tick(); // Attend que Svelte mette à jour le DOM
        setTimeout(() => {
            scrollToBottom();
        }, 50); // Petit délai pour laisser le temps au rendu CSS
    } catch(e) {
        loading = false;
    }
  });

  function scrollToBottom() {
    if (terminalContainer) {
      terminalContainer.scrollTop = terminalContainer.scrollHeight;
    }
  }

  function isError(line: string): boolean {
    const lower = line.toLowerCase();
    return lower.includes('error') || lower.includes('exception') || lower.includes('fail');
  }

  function parseLog(line: string) {
     const parts = line.split(' - ');
     if (parts.length > 1) {
         return { time: parts[0], msg: parts.slice(1).join(' - ') };
     }
     return { time: '', msg: line };
  }
</script>

<div class="logs-page">
  <!-- Header -->
  <header class="app-bar">
      <button class="icon-btn" on:click={() => window.history.back()}>
        <Icon data={icons.arrow_back} size={28} color="white" />
      </button>
      <SimpleText type="bigTitle" text="Logs Système" />
      <div style="width: 28px;"></div>
  </header>
  
  <div class="content">
      <div class="terminal-window">
        <!-- Header du Terminal (Simplifié sans les boutons) -->
        <div class="terminal-header">
            <span class="terminal-title">/var/log/fiebooth/syslog</span>
        </div>

        <div class="terminal-body" bind:this={terminalContainer}>
            {#if loading}
                <div class="loader-line">> Initialisation du flux...</div>
                <div class="spinner"></div>
            {:else if logs.length === 0}
                <div class="loader-line">> Aucun log disponible.</div>
            {:else}
                {#each logs as log, i}
                    {@const {time, msg} = parseLog(log)}
                    {@const error = isError(log)}
                    
                    <div class="log-row" class:error-row={error}>
                        <span class="line-number">{i + 1}</span>
                        <div class="log-content">
                            {#if time}
                                <span class="timestamp">[{time}]</span>
                            {/if}
                            <span class="message">{msg}</span>
                        </div>
                    </div>
                {/each}
                <div class="cursor-line">
                    <span class="prompt">$</span> <span class="cursor">_</span>
                </div>
            {/if}
        </div>
      </div>
  </div>
</div>

<style>
  .logs-page { 
    background-color: var(--color-primary-dark); 
    height: 100vh; 
    display: flex; 
    flex-direction: column;
    overflow: hidden;
  }

  .app-bar { 
    flex-shrink: 0;
    height: 80px; 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    padding: 0 15px;
    background-color: rgba(0,0,0,0.2); 
  }
  .icon-btn { background: none; border: none; cursor: pointer; padding: 5px; }

  .content { 
    flex: 1; 
    padding: 10px 15px 20px 15px; 
    display: flex; 
    flex-direction: column;
    min-height: 0; 
  }

  .terminal-window {
    flex: 1;
    background-color: #1e1e1e; 
    border-radius: 4px; /* Coins moins arrondis pour faire plus "pro" */
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    border: 1px solid rgba(255,255,255,0.1);
  }

  .terminal-header {
    height: 30px;
    background-color: #2d2d2d;
    display: flex;
    align-items: center;
    padding: 0 10px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    justify-content: flex-start; /* Aligné à gauche */
  }

  .terminal-title { 
    color: #aaa; 
    font-size: 12px; 
    font-family: monospace; 
  }

  .terminal-body {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    font-family: 'Fira Code', 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.5;
    color: #d4d4d4;
    scroll-behavior: auto; /* Important: auto pour que le jump soit instantané au chargement */
  }

  .log-row {
    display: flex;
    margin-bottom: 2px;
    align-items: flex-start;
  }
  
  .line-number {
    width: 35px;
    text-align: right;
    margin-right: 15px;
    color: #444; 
    flex-shrink: 0;
    user-select: none;
    font-size: 11px;
    padding-top: 1px;
  }

  .log-content { word-break: break-word; }

  .timestamp {
    color: var(--color-secondary); 
    margin-right: 8px;
    font-weight: bold;
    opacity: 0.8;
  }

  .error-row .message {
    color: var(--color-error); 
    font-weight: bold;
  }
  .error-row .line-number {
    color: rgba(252, 119, 89, 0.4);
  }

  .cursor-line {
    margin-top: 10px;
    padding-left: 50px; 
    color: var(--color-secondary);
  }
  .cursor { animation: blink 1s step-end infinite; }
  @keyframes blink { 50% { opacity: 0; } }

  .spinner { margin: 20px auto; width: 20px; height: 20px; border: 2px solid #fff; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .terminal-body::-webkit-scrollbar { width: 10px; }
  .terminal-body::-webkit-scrollbar-track { background: #1e1e1e; }
  .terminal-body::-webkit-scrollbar-thumb { background: #444; border-radius: 0; } /* Scrollbar carré style pro */
  .terminal-body::-webkit-scrollbar-thumb:hover { background: #555; }
</style>