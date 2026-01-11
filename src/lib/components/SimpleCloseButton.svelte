<!-- src/lib/components/SimpleCloseButton.svelte -->
<script lang="ts">
  import { createEventDispatcher } from 'svelte';
	import Icon from './Icon.svelte';
	import { icons } from '$lib/icons';
  
  // En Flutter c'était Navigator.pop(). En Svelte on émet un event "close"
  // que le parent écoutera pour masquer le composant ou changer de page.
  const dispatch = createEventDispatcher();
</script>

<button class="close-btn" on:click={() => dispatch('close')}>
  <Icon data={icons.close} size={30} color="var(--color-primary-light)" />
</button>

<style>
  .close-btn {
    width: 40px;
    height: 40px;
    background: transparent;
    border: none;
    color: var(--color-primary-light);
    font-size: 24px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .close-btn:hover {
    opacity: 0.8;
  }
</style>