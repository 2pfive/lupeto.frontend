<template>
    <main class="p-5 w-full flex flex-col gap-8 flex-1 min-h-0 overflow-y-auto">
        <template v-if="app">
            <button type="button" @click="router.push({ name: 'app' })"
                class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
                <LucidIcon name="ArrowLeft" :size="14"></LucidIcon>
                Retour aux applications
            </button>

            <div class="flex items-start justify-between gap-4 flex-wrap">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shrink-0"
                        :class="avatarGradients[app.id % avatarGradients.length]">
                        {{ initials(app.nom) }}
                    </div>
                    <div class="flex flex-col gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                            <h4 class="text-lg font-extrabold text-main">{{ app.nom }}</h4>
                            <button type="button" @click="copyCode"
                                class="flex items-center gap-1.5 text-[11px] font-semibold text-light bg-[var(--color-surface-hover)] border border-default rounded-xs px-2 py-1 cursor-pointer hover:text-main">
                                {{ app.code }}
                                <LucidIcon name="Copy" :size="11"></LucidIcon>
                            </button>
                        </div>
                        <div class="flex items-center gap-2">
                            <TagComponent :color="environnementTheme[app.environnement].color">
                                {{ environnementTheme[app.environnement].label }}
                            </TagComponent>
                            <TagComponent :color="statutTheme[app.statut].color">
                                {{ statutTheme[app.statut].label }}
                            </TagComponent>
                        </div>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <ButtonOutline @click="toggleStatut">
                        {{ app.statut === 'suspended' ? "Réactiver l'application" : "Suspendre l'application" }}
                        <LucidIcon :name="app.statut === 'suspended' ? 'Play' : 'PauseCircle'" :size="14"></LucidIcon>
                    </ButtonOutline>
                </div>
            </div>

            <div class="grid grid-cols-4 gap-5">
                <div class="bg-white border border-default rounded-xs p-4 flex flex-col gap-1">
                    <span class="text-light text-xs font-semibold">Créée par</span>
                    <span class="text-main text-sm font-bold">{{ app.creePar }}</span>
                </div>
                <div class="bg-white border border-default rounded-xs p-4 flex flex-col gap-1">
                    <span class="text-light text-xs font-semibold">Environnement</span>
                    <span class="text-main text-sm font-bold">{{ environnementTheme[app.environnement].label }}</span>
                </div>
                <div class="bg-white border border-default rounded-xs p-4 flex flex-col gap-1">
                    <span class="text-light text-xs font-semibold">Statut</span>
                    <span class="text-main text-sm font-bold">{{ statutTheme[app.statut].label }}</span>
                </div>
                <div class="bg-white border border-default rounded-xs p-4 flex flex-col gap-1">
                    <span class="text-light text-xs font-semibold">Clés API actives</span>
                    <span class="text-main text-sm font-bold">{{ app.clesApi }}</span>
                </div>
            </div>
        </template>

        <template v-else>
            <div class="flex flex-col items-center justify-center gap-3 py-24 text-center">
                <span class="text-main font-bold">Application introuvable</span>
                <span class="text-light text-xs">L'identifiant « {{ route.params.id }} » ne correspond à aucune
                    application.</span>
                <ButtonOutline @click="router.push({ name: 'app' })">Retour aux applications</ButtonOutline>
            </div>
        </template>
    </main>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import { appRows, avatarGradients, initials, statutTheme, environnementTheme } from '../../data/merchantApps';

const route = useRoute();
const router = useRouter();

const app = computed(() => appRows.find(row => row.id === Number(route.params.id)));

function toggleStatut() {
    if (!app.value) return
    app.value.statut = app.value.statut === 'suspended' ? 'valide' : 'suspended'
}

function copyCode() {
    if (!app.value) return
    navigator.clipboard?.writeText(app.value.code)
}
</script>
