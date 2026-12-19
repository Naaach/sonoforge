<script lang="ts">
  import Check from 'lucide-svelte/icons/check';
import Info from 'lucide-svelte/icons/info';
import X from 'lucide-svelte/icons/x';
  import { toasts } from '../stores/ui.svelte';
  import { tr } from '../i18n';
</script>

<div class="toasts" aria-live="polite" aria-atomic="false">
  {#each toasts.items as t (t.id)}
    <div class="toast toast-{t.tone}" role="status">
      <span class="toast-ico">
        {#if t.tone === 'ok'}
          <Check size={15} strokeWidth={2.4} />
        {:else}
          <Info size={15} strokeWidth={2.4} />
        {/if}
      </span>
      <span class="toast-text">{t.text}</span>
      <button class="toast-close" aria-label={tr('Cerrar aviso')} onclick={() => toasts.dismiss(t.id)}>
        <X size={13} />
      </button>
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 100;
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-end;
    pointer-events: none;
    max-width: min(420px, calc(100vw - 24px));
  }

  .toast {
    pointer-events: auto;
    display: flex;
    align-items: flex-start;
    gap: 9px;
    padding: 11px 12px 11px 13px;
    border-radius: 13px;
    background: var(--ink);
    color: var(--bg);
    box-shadow: var(--shadow-2);
    font-size: 13.5px;
    line-height: 1.4;
    animation: timbre-pop 0.22s ease both;
  }

  .toast-ico {
    flex: none;
    margin-top: 1px;
    opacity: 0.9;
  }

  .toast-ok .toast-ico {
    color: var(--ok);
  }

  .toast-warn .toast-ico {
    color: var(--warn);
  }

  .toast-text {
    min-width: 0;
  }

  .toast-close {
    flex: none;
    color: inherit;
    opacity: 0.55;
    padding: 2px;
    border-radius: 5px;
    margin-top: 1px;
  }

  .toast-close:hover {
    opacity: 1;
  }
</style>
