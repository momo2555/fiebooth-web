<script lang="ts">
  import { dialogStore, dialogUtils } from '$lib/stores';
  import ActionButton from './ActionButton.svelte';
  import SimpleText from './SimpleText.svelte';
</script>

{#if $dialogStore.isOpen}
<div class="overlay">
  <div class="dialog">
      <div class="header">
          <SimpleText type="titleText" text={$dialogStore.title} />
      </div>
      <div class="body">
          <SimpleText type="label" text={$dialogStore.content} color="var(--color-text-dark)" />
      </div>
      <div class="footer">
          {#if $dialogStore.leftButton}
              <ActionButton 
                  type="squaredDark" 
                  text={$dialogStore.leftButton.title} 
                  action={$dialogStore.leftButton.action} 
              />
          {/if}
          {#if $dialogStore.rightButton}
              <ActionButton 
                  type="squaredLight" 
                  text={$dialogStore.rightButton.title} 
                  action={$dialogStore.rightButton.action} 
              />
          {/if}
      </div>
  </div>
</div>
{/if}

<style>
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 1000; display: flex; justify-content: center; align-items: center; }
  .dialog { background: var(--color-background); width: 80%; max-width: 400px; border-radius: 4px; overflow: hidden; }
  .header { height: 65px; background: var(--color-primary); display: flex; justify-content: center; align-items: center; }
  .body { padding: 20px; text-align: center; }
  .footer { display: flex; justify-content: flex-end; padding: 10px; gap: 10px; }
</style>