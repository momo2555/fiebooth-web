<!-- src/lib/components/PhotosLengthIndicator.svelte -->
<script lang="ts">
  import { photosList } from '$lib/stores';
  import SimpleText from './SimpleText.svelte';

  // Le $ devant photosList permet de s'abonner automatiquement aux changements (réactivité magique de Svelte)
</script>

<div class="indicator-container">
  <div class="pill">
    <SimpleText type="label" text="{$photosList.length.toString()}" />
  </div>
</div>

<style>
  .indicator-container {
    display: flex;
    justify-content: center;
    padding: 0 15px;
  }
  .pill {
    height: 35px;
    background-color: var(--color-secondary);
    border-radius: 40px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer; /* Si tu veux remettre le onTap plus tard */
  }
</style>