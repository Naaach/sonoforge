<script lang="ts">
  import { inlineMd } from '../markdown';

  let { text }: { text: string } = $props();
</script>

<span class="md">{@html inlineMd(text)}</span>
