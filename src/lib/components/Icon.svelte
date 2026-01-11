<!-- src/lib/components/Icon.svelte -->
<script lang="ts">
  export let data: string; // Le chemin SVG (path)
  export let size: number = 24;
  export let color: string = 'currentColor'; // Hérite de la couleur du texte par défaut
  export let viewBox: string = '0 0 24 24';
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox={viewBox}
  fill={color}
  class="icon"
>
  <path d={data} />
</svg>

<style>
  .icon {
    display: inline-block;
    vertical-align: middle;
    /* Permet aux transitions de couleur de fonctionner */
    transition: fill 0.2s; 
  }
</style>