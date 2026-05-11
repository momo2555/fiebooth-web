<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import GlobalDialog from '$lib/components/GlobalDialog.svelte';
	import '../app.css';

	let { children } = $props();
</script>

<GlobalDialog />

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
