<!-- src/lib/components/ActionButton.svelte -->
<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let text: string;
  export let type: 'primary' | 'secondary' | 'danger' | 'surface' | 'smallRounded' | 'sideMenu' | 'squaredLight' | 'squaredDark' | 'action' = 'primary';
  export let wait: boolean = false;
  export let disabled: boolean = false;
  export let icon: string | undefined = undefined;
  
  // CORRECTION : On déclare la prop 'action'
  export let action: (() => void) | undefined = undefined;

  $: styleClass = getStyleClass(type);

  function getStyleClass(t: string) {
      if (t === 'smallRounded' || t === 'squaredLight' || t === 'action') return 'primary';
      if (t === 'squaredDark') return 'secondary';
      if (t === 'sideMenu') return 'surface';
      return t;
  }

  const dispatch = createEventDispatcher();

  function handleClick() {
    if (!disabled && !wait) {
      // CORRECTION : On exécute la fonction passée en paramètre
      if (action) action();
      
      // On émet aussi l'événement 'click' standard au cas où on utilise on:click
      dispatch('click');
    }
  }
</script>

<button 
  class="btn {styleClass}" 
  class:disabled 
  class:wait
  on:click={handleClick}
  disabled={disabled || wait}
>
  <div class="content">
      {#if wait}
        <div class="spinner"></div>
      {:else}
        {#if icon}
            <svg viewBox="0 0 24 24" class="btn-icon"><path d={icon}/></svg>
        {/if}
        <span class="label">{text}</span>
      {/if}
  </div>
</button>

<style>
  /* --- BASE STYLE --- */
  .btn {
    position: relative;
    width: 100%;
    padding: 16px 24px;
    border: none;
    border-radius: 12px;
    font-family: var(--font-family-base);
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    letter-spacing: 0.5px;
    transform: translateY(0); 
  }

  .btn:not(.disabled):not(.wait):hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 15px rgba(0,0,0,0.15);
  }

  .btn:not(.disabled):not(.wait):active {
      transform: translateY(1px);
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  }

  /* --- VARIANTS --- */

  /* PRIMARY (Or/Jaune) */
  .primary {
      background-color: var(--color-secondary);
      color: var(--color-secondary-dark);
      box-shadow: 0 4px 10px rgba(222, 173, 110, 0.3);
  }

  /* SECONDARY (Gris Foncé) */
  .secondary {
      background-color: var(--color-primary-dark);
      color: var(--color-primary-light);
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  }

  /* DANGER (Rouge) */
  .btn.danger {
      background-color: var(--color-error);
      color: white;
      box-shadow: 0 4px 10px rgba(252, 119, 89, 0.3);
  }

  /* SURFACE (Gris Clair / Menu) */
  .surface {
      background-color: rgba(0,0,0,0.05);
      color: var(--color-primary-dark);
      border: 1px solid rgba(0,0,0,0.05);
      justify-content: flex-start;
      padding-left: 20px;
      text-align: left;
  }
  .surface:hover {
      background-color: white;
      border-color: rgba(0,0,0,0.1);
  }
  .surface .content { width: 100%; display: flex; justify-content: flex-start; }


  /* --- ETATS --- */
  .disabled {
      opacity: 0.5;
      cursor: not-allowed;
      filter: grayscale(1);
  }

  .content {
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 1;
  }

  .spinner {
      width: 20px;
      height: 20px;
      border: 3px solid currentColor;
      border-bottom-color: transparent;
      border-radius: 50%;
      animation: rotation 1s linear infinite;
  }
  .btn-icon { width: 20px; height: 20px; fill: currentColor; }

  @keyframes rotation { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>