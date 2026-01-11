<script lang="ts">
  // Props
  export let text: string;
  export let type: 'default' | 'bigTitle' | 'menuTitle' | 'bigText' | 'titleText' | 'label' | 'darkLabel' | 'labelTitle' | 'date' | 'msgDark' | 'msgLight' | 'simple' | 'darkTitle' = 'default';
  export let size: number | undefined = undefined;
  export let color: string | undefined = undefined;
  export let center: boolean = true;
  export let cut: boolean = false;
  
  // On pointe tout vers var(--font-family-base) ou display
  const styles: any = {
    default:     { font: 'var(--font-family-base)', size: 14, weight: 400, color: 'var(--color-primary-light)' },
    
    // Titres (anciennement Smoothie Shoppe / Irish Grover)
    bigTitle:    { font: 'var(--font-family-display)', size: 42, weight: 700, color: 'var(--color-primary-light)' },
    menuTitle:   { font: 'var(--font-family-display)', size: 12, weight: 600, color: 'var(--color-primary-light)' },
    
    // Gros textes (anciennement Reem Kufi Fun)
    bigText:     { font: 'var(--font-family-base)', size: 32, weight: 600, color: 'var(--color-primary-light)' },
    titleText:   { font: 'var(--font-family-base)', size: 24, weight: 600, color: 'var(--color-text-light)' },
    label:       { font: 'var(--font-family-base)', size: 18, weight: 600, color: 'var(--color-on-surface)' },
    darkLabel:   { font: 'var(--font-family-base)', size: 18, weight: 600, color: 'var(--color-background)' },
    labelTitle:  { font: 'var(--font-family-base)', size: 24, weight: 600, color: 'var(--color-text-light)' },
    
    simple:      { font: 'var(--font-family-base)', size: 14, weight: 400, color: 'var(--color-text-dark)' },
    darkTitle:   { font: 'var(--font-family-base)', size: 20, weight: 700, color: 'var(--color-text-dark)' },
  };

  $: currentStyle = styles[type] || styles.default;
  $: finalSize = size ?? currentStyle.size;
  $: finalColor = color ?? currentStyle.color;
  $: finalFont = currentStyle.font;
  $: finalWeight = currentStyle.weight;
</script>

<!-- Le reste du fichier (HTML et style) ne change pas -->
<div 
  class="simple-text"
  class:cut={cut}
  class:center={center}
  style:font-family={finalFont}
  style:font-size="{finalSize}px"
  style:font-weight={finalWeight}
  style:color={finalColor}
>
  {text}
</div>

<style>
  .simple-text {
    line-height: 1.3; /* Un peu plus aéré pour du sans-serif */
    transition: color 0.2s;
  }
  .center { text-align: center; }
  .cut {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>