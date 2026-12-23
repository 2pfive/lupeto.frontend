<template>
    <!-- Chevron qui se prolonge en flèche au survol du parent .group -->
    <svg class="mk-arrow" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path class="mk-arrow__line" d="M0 5h7" />
        <path class="mk-arrow__tip" d="M1 1l4 4-4 4" />
    </svg>
</template>

<style scoped>
.mk-arrow {
    flex-shrink: 0;
    margin-left: 6px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
}

.mk-arrow__line {
    opacity: 0;
    transition: opacity 150ms var(--mk-ease);
}

.mk-arrow__tip {
    transition: transform 150ms var(--mk-ease);
}

:global(.group:hover) .mk-arrow__line,
:global(.group:focus-visible) .mk-arrow__line {
    opacity: 1;
}

:global(.group:hover) .mk-arrow__tip,
:global(.group:focus-visible) .mk-arrow__tip {
    transform: translateX(3px);
}
</style>
