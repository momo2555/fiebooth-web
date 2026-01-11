<!-- src/lib/components/ActionButton.svelte -->
<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let text: string;
  export let type: 'default' | 'smallRounded' | 'sideMenu' | 'action' | 'squaredLight' | 'squaredDark' = 'default';
  export let expanded: boolean = false;
  export let wait: boolean = false;
  export let disabled: boolean = false;
  export let action: (() => void) | undefined = undefined;

  const dispatch = createEventDispatcher();

  function handleClick() {
    if (!disabled && !wait) {
      if (action) action();
      dispatch('click');
    }
  }
</script>

<button 
  class="btn {type}" 
  class:expanded 
  class:disabled 
  on:click={handleClick}
  disabled={disabled || wait}
>
  <span class="label">{text}</span>
  {#if wait}
    <span class="loader"></span>
  {/if}
</button>

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 12px 25px;
    font-family: 'Reem Kufi Fun', sans-serif;
    font-size: 18px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    gap: 10px;
    /* Par défaut (default) */
    background: transparent;
    color: var(--color-primary-light);
    border: 1px solid var(--color-secondary);
  }

  .btn:active { transform: scale(0.98); }
  .expanded { width: 100%; }

  /* Types */
  .smallRounded {
    background-color: var(--color-secondary);
    color: var(--color-secondary-light); /* ou onSecondary */
    border-radius: 10px;
    border: none;
  }

  .sideMenu {
    background-color: var(--color-surface);
    color: var(--color-primary-light);
    width: 100%;
    justify-content: flex-start; /* Alignement gauche comme dans Flutter sideMenu ? A vérifier */
    border-radius: 0;
    min-height: 60px;
  }

  .action {
    background-color: var(--color-secondary);
    color: var(--color-secondary-light);
    width: 100%;
    min-height: 70px; /* expanded height */
  }

  .squaredLight {
    background-color: var(--color-secondary);
    color: var(--color-secondary-light);
    border-radius: 0;
  }

  .squaredDark {
    background-color: var(--color-primary);
    color: var(--color-on-surface);
    border-radius: 0;
  }

  /* Loader simple en CSS pur */
  .loader {
    width: 16px;
    height: 16px;
    border: 2px solid #FFF;
    border-bottom-color: transparent;
    border-radius: 50%;
    animation: rotation 1s linear infinite;
  }
  @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>