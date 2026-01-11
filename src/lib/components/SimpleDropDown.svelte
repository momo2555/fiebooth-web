<!-- src/lib/components/SimpleDropDown.svelte -->
<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  export let items: string[] = [];
  export let value: string = "";
  
  const dispatch = createEventDispatcher();

  function handleChange(e: Event) {
    const target = e.target as HTMLSelectElement;
    value = target.value;
    dispatch('change', value);
  }

  // Initial value safety
  if (!value && items.length > 0) value = items[0];
</script>

<div class="dropdown-wrapper">
  <select class="dropdown" bind:value on:change={handleChange}>
    {#each items as item}
      <option value={item}>{item}</option>
    {/each}
  </select>
  <span class="arrow">▼</span>
</div>

<style>
  .dropdown-wrapper {
    position: relative;
    background-color: #EBEBEB; /* Filled style par défaut */
    border-radius: 10px;
    width: 100%;
  }

  .dropdown {
    width: 100%;
    padding: 17px;
    padding-right: 40px; /* Espace pour la flèche */
    border: none;
    background: transparent;
    border-radius: 10px;
    appearance: none; /* Cache le style natif */
    font-family: 'Reem Kufi Fun', sans-serif;
    color: var(--color-primary-dark);
    font-size: 18px;
    cursor: pointer;
    outline: none;
  }

  .arrow {
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--color-primary-dark);
    font-size: 0.8rem;
  }
</style>