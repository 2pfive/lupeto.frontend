import type { Directive, DirectiveBinding } from 'vue';
import useAuthStore from '../stores/auth';

const DENIED = "Vous n'êtes pas autorisé à effectuer cette opération";

type Guarded = HTMLElement & { _denied?: boolean };

function apply(el: Guarded, binding: DirectiveBinding<string>) {
    const denied = !useAuthStore().can(binding.value);
    el._denied = denied;
    el.classList.toggle('is-denied', denied);
    if (denied) {
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('title', DENIED);
    } else if (el.getAttribute('title') === DENIED) {
        el.removeAttribute('aria-disabled');
        el.removeAttribute('title');
    }
}

/**
 * `v-can="'app:create'"` : grise le bouton et bloque le clic sans la permission.
 * Confort d'interface uniquement, le contrôle réel est fait par le gateway.
 */
export const vCan: Directive<Guarded, string> = {
    beforeMount(el, binding) {
        el.addEventListener('click', (event) => {
            if (!el._denied) return;
            event.preventDefault();
            event.stopImmediatePropagation();
        }, true);
        apply(el, binding);
    },
    updated: apply,
};
