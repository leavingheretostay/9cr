<!-- Copyright (c) 2027 9cr. All rights reserved. -->
<script lang="ts">
    // Keep the Android preview connected to the real, maintained 9cr experience.
    // The public website landing page remains separate from this app route.
    import ExistingHome from '../+page.svelte';
</script>

<svelte:head>
    <meta name="theme-color" content="#101512" />
    <meta name="application-name" content="9cr" />
    <title>9cr App</title>
</svelte:head>

<ExistingHome />
