<template>
    <!-- Bande diagonale en dégradé animé, sous le hero des pages produit (comme sur stripe.com/fr/payments) -->
    <div class="mk-band-wrap pointer-events-none" aria-hidden="true">
        <div class="mk-band">
            <div class="mk-band-sheen"></div>
        </div>
    </div>
</template>

<style scoped>
.mk-band-wrap {
    position: absolute;
    inset: 0;
    overflow: hidden;
}

.mk-band {
    position: absolute;
    left: -10%;
    right: -10%;
    top: 50%;
    height: 240px;
    transform: translateY(-50%) skewY(-10deg);
    background: linear-gradient(100deg, #3b5bfd 0%, #562ae6 22%, #8b3cf0 40%, #c35cf2 56%, #f06aa8 72%, #fb923c 88%, #ffb36b 100%);
    background-size: 180% 100%;
    animation: mk-band-flow 16s var(--mk-ease-in-out) infinite alternate;
}

.mk-band-sheen {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(60% 120% at 30% 0%, rgba(255, 255, 255, 0.35), transparent 60%),
        linear-gradient(180deg, rgba(255, 255, 255, 0.18), transparent 45%, rgba(17, 11, 54, 0.12));
    mix-blend-mode: soft-light;
}

@keyframes mk-band-flow {
    from { background-position: 0% 50%; }
    to { background-position: 100% 50%; }
}

@media (max-width: 767px) {
    .mk-band {
        height: 150px;
    }
}
</style>
