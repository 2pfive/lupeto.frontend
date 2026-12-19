<template>
    <div class="flex flex-col gap-10">
        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <SettingsSection title="Notifications"
            description="Choisissez les notifications que reçoivent tous les membres du workspace. Les autres restent réservées au propriétaire et aux personnes concernées.">
            <div v-if="loading" class="flex justify-center py-12">
                <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            </div>

            <template v-else-if="settings">
                <AlertMessage v-if="!settings.editable" tone="info">
                    Seul le propriétaire du workspace peut modifier ces réglages.
                </AlertMessage>

                <ul aria-label="Partage des notifications">
                    <li v-for="item in settings.categories" :key="item.category">
                        <SettingRow :icon="categoryMeta(item.category).icon" :label="categoryMeta(item.category).label"
                            :description="categoryMeta(item.category).description">
                            <template #badge>
                                <TagComponent :color="item.shared ? 'primary' : 'neutral'">
                                    {{ item.shared ? 'Tous les membres' : 'Propriétaire' }}
                                </TagComponent>
                            </template>
                            <SwitchInput :model-value="item.shared" :label="`Partager « ${categoryMeta(item.category).label} » avec tous les membres`"
                                :disabled="!settings.editable || saving === item.category"
                                @update:model-value="(shared: boolean) => toggle(item.category, shared)" />
                        </SettingRow>
                    </li>
                </ul>

                <p class="text-xs text-light">
                    Le propriétaire et la personne à l'origine d'un événement sont toujours notifiés.
                    Chaque notification est aussi envoyée par e-mail.
                </p>
            </template>
        </SettingsSection>
    </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SettingsSection from '../../../components/settings/SettingsSection.vue';
import SettingRow from '../../../components/settings/SettingRow.vue';
import SwitchInput from '../../../components/common/forms/SwitchInput.vue';
import AlertMessage from '../../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../../components/common/tags/TagComponent.vue';
import { NotificationService, type NotificationSettings } from '../../../services/notifications';
import { errorMessage } from '../../../services/api/request';
import { categoryMeta } from '../../../utils/notifications';

const settings = ref<NotificationSettings | null>(null)
const loading = ref(true)
const saving = ref('')
const error = ref('')

async function toggle(category: string, shared: boolean) {
    const target = settings.value?.categories.find((c) => c.category === category)
    if (!target || !settings.value?.editable) return
    target.shared = shared
    saving.value = category
    error.value = ''
    try {
        await NotificationService.updateSetting(category, shared)
    } catch (err) {
        target.shared = !shared
        error.value = errorMessage(err, "Impossible d'enregistrer le réglage")
    } finally {
        saving.value = ''
    }
}

onMounted(async () => {
    try {
        settings.value = (await NotificationService.getSettings()).data
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger les réglages')
    } finally {
        loading.value = false
    }
})
</script>
