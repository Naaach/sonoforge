<script lang="ts">
  import { inlineMd } from '../markdown';
  import { linkGlossary } from '../content/glossary';
  import { locale } from '../stores/locale.svelte';

  let { text }: { text: string } = $props();
</script>

<span class="md">{@html linkGlossary(inlineMd(text), locale.locale)}</span>
