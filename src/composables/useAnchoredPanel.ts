import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

interface Options {
    /** Le panneau est au moins aussi large que son déclencheur (listes déroulantes). */
    matchWidth?: boolean;
    /** Côté du déclencheur auquel le panneau s'aligne. */
    align?: 'start' | 'end';
    gap?: number;
}

const MARGIN = 8;

/**
 * Panneau flottant ancré à un bouton : affiché dans <body> (jamais rogné par un conteneur ni
 * masqué par la barre latérale), maintenu dans la fenêtre, ouvert vers le haut s'il manque de
 * place en dessous. Se ferme au clic extérieur, avec Échap, et si la page défile.
 */
export function useAnchoredPanel({ matchWidth = false, align = 'start', gap = 4 }: Options = {}) {
    const triggerRef = ref<HTMLElement | null>(null);
    const panelRef = ref<HTMLElement | null>(null);
    const isOpen = ref(false);
    const positioned = ref(false);
    const style = ref<Record<string, string>>({});

    function place() {
        const trigger = triggerRef.value;
        const panel = panelRef.value;
        if (!trigger || !panel) return;

        const anchor = trigger.getBoundingClientRect();
        const size = panel.getBoundingClientRect();
        const width = matchWidth ? Math.max(anchor.width, size.width) : size.width;

        const wanted = align === 'end' ? anchor.right - width : anchor.left;
        const left = Math.min(Math.max(MARGIN, wanted), Math.max(MARGIN, window.innerWidth - width - MARGIN));

        const below = window.innerHeight - anchor.bottom - gap - MARGIN;
        const above = anchor.top - gap - MARGIN;
        const openUp = size.height > below && above > below;

        style.value = {
            left: `${left}px`,
            ...(matchWidth ? { minWidth: `${anchor.width}px` } : {}),
            ...(openUp ? { bottom: `${window.innerHeight - anchor.top + gap}px` } : { top: `${anchor.bottom + gap}px` }),
            maxHeight: `${Math.max(160, openUp ? above : below)}px`,
        };
        positioned.value = true;
    }

    async function open() {
        positioned.value = false;
        isOpen.value = true;
        await nextTick();
        place();
    }

    const close = () => { isOpen.value = false; };
    const toggle = () => (isOpen.value ? close() : open());

    const inside = (target: EventTarget | null) =>
        target instanceof Node && Boolean(triggerRef.value?.contains(target) || panelRef.value?.contains(target));

    const onPointerDown = (event: PointerEvent) => { if (isOpen.value && !inside(event.target)) close(); };
    const onKeydown = (event: KeyboardEvent) => { if (event.key === 'Escape' && isOpen.value) { close(); triggerRef.value?.focus(); } };
    // défilement de la page : on ferme ; celui du panneau lui-même ne doit pas le fermer
    const onScroll = (event: Event) => { if (isOpen.value && !inside(event.target)) close(); };
    const onResize = () => { if (isOpen.value) place(); };

    onMounted(() => {
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeydown);
        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onResize);
    });
    onBeforeUnmount(() => {
        document.removeEventListener('pointerdown', onPointerDown);
        document.removeEventListener('keydown', onKeydown);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onResize);
    });

    return { triggerRef, panelRef, isOpen, positioned, style, open, close, toggle, place };
}
