<template>
    <div class="bg-white border rounded-xs p-4 flex flex-col gap-3"
        :class="status === 'REJECTED' ? 'border-[var(--color-error)]' : 'border-default'">
        <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-2 min-w-0">
                <span class="w-8 h-8 rounded-xs bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                    <FileText v-if="requirement.allow_documents" :size="15" />
                    <Type v-else :size="15" />
                </span>
                <div class="flex flex-col min-w-0">
                    <span class="text-xs font-bold text-main">{{ requirement.label }}</span>
                    <span class="text-[10px] text-light">{{ requirement.is_required ? 'Obligatoire' : 'Facultatif' }}</span>
                </div>
            </div>
            <TagComponent :color="SUBMISSION_STATUS[status].color">{{ SUBMISSION_STATUS[status].label }}</TagComponent>
        </div>

        <AlertMessage v-if="status === 'REJECTED' && submission?.reviewer_comment" tone="warning">
            <strong>Motif du rejet :</strong> {{ submission.reviewer_comment }}
        </AlertMessage>

        <!-- Soumission actuelle -->
        <div v-if="submission && hasContent" class="flex flex-col gap-1.5 bg-[var(--color-background)] rounded-xs p-2.5 text-[11px]">
            <span v-if="submission.text_value" class="text-main"><span class="text-light">Valeur : </span>{{ submission.text_value }}</span>
            <span v-for="(value, field) in submission.json_value ?? {}" :key="field" class="text-main">
                <span class="text-light">{{ JSON_FIELD_LABELS[field] ?? field }} : </span>{{ value }}
            </span>
            <div v-if="submission.documents.length" class="flex flex-wrap gap-2">
                <AttachmentTile v-for="(doc, index) in submission.documents" :key="doc.id"
                    :href="PartnerService.documentUrl(doc.data.filename)" :mimetype="doc.data.mimetype" :bytes="doc.data.size"
                    :title="submission.documents.length > 1 ? `Fichier ${index + 1}` : 'Fichier joint'" />
            </div>
        </div>

        <AlertMessage v-if="editable && !key" tone="warning">
            Cette pièce ne peut pas encore être déposée en ligne (exigence mal configurée côté plateforme).
            Contactez le support LupétoPay.
        </AlertMessage>

        <template v-else-if="canEdit">
            <button v-if="status === 'SUBMITTED' && !editing" type="button" @click="editing = true"
                class="flex items-center gap-1.5 text-[11px] font-semibold text-primary hover:underline cursor-pointer w-fit">
                <Pencil :size="12" /> Remplacer ma soumission
            </button>

            <div v-else class="flex flex-col gap-3">
                <FormField v-if="requirement.allow_text" :label="textLabel">
                    <TextInput :model-value="modelValue.text" @update:model-value="patch({ text: String($event) })"
                        :placeholder="textPlaceholder" />
                </FormField>

                <div v-if="jsonFields.length" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField v-for="field in jsonFields" :key="field" :label="JSON_FIELD_LABELS[field] ?? field">
                        <TextInput :type="field === 'dob' ? 'date' : 'text'" :model-value="modelValue.json[field] ?? ''"
                            @update:model-value="patch({ json: { ...modelValue.json, [field]: String($event) } })" />
                    </FormField>
                </div>

                <div v-if="requirement.allow_documents" class="flex flex-col gap-2">
                    <label class="flex items-center justify-center gap-2 border-2 border-dashed border-default rounded-xs py-4 px-3 text-[11px] font-semibold text-muted cursor-pointer hover:border-[var(--color-primary)] hover:text-primary transition-colors">
                        <Upload :size="14" />
                        {{ modelValue.files.length ? 'Ajouter un autre fichier' : 'Choisir un fichier' }}
                        <span class="text-light font-medium">({{ acceptLabel }}, 10 Mo max)</span>
                        <input type="file" class="hidden" multiple :accept="accept" @change="onFiles" />
                    </label>
                    <span v-if="fileError" class="text-[11px] text-error font-medium">{{ fileError }}</span>
                    <div v-for="(file, index) in modelValue.files" :key="`${file.name}-${index}`"
                        class="flex items-center gap-2 text-[11px] border border-default rounded-xs px-2.5 py-1.5">
                        <Paperclip :size="12" class="text-light shrink-0" />
                        <span class="flex-1 min-w-0 truncate text-main">{{ file.name }}</span>
                        <span class="text-light shrink-0">{{ (file.size / 1024 / 1024).toFixed(1) }} Mo</span>
                        <button type="button" @click="removeFile(index)" class="text-light hover:text-error cursor-pointer">
                            <X :size="12" />
                        </button>
                    </div>
                </div>

                <span v-if="submission?.documents.length && modelValue.files.length" class="text-[10px] text-warning">
                    Les nouveaux fichiers remplaceront ceux déjà déposés.
                </span>
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { FileText, Paperclip, Pencil, Type, Upload, X } from 'lucide-vue-next';
import TagComponent from '../common/tags/TagComponent.vue';
import AttachmentTile from './AttachmentTile.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import FormField from '../common/forms/FormField.vue';
import TextInput from '../common/forms/TextInput.vue';
import {
    PartnerService, requirementJsonFields, requirementKey,
    type KycRequirement, type KycSubmission, type RequirementDraft,
} from '../../services/partner';
import { JSON_FIELD_LABELS, KYC_MAX_FILE_SIZE, SUBMISSION_STATUS } from '../../utils/kyc';

const props = defineProps<{
    requirement: KycRequirement
    submission?: KycSubmission
    /** Seul le propriétaire du workspace peut soumettre le dossier. */
    editable: boolean
    modelValue: RequirementDraft
}>()

const emit = defineEmits<{ 'update:modelValue': [value: RequirementDraft] }>()

const editing = ref(false)
const fileError = ref('')

const key = computed(() => requirementKey(props.requirement))
const status = computed(() => props.submission?.status ?? 'MISSING')
const canEdit = computed(() => props.editable && status.value !== 'APPROVED')
const jsonFields = computed(() => requirementJsonFields(props.requirement))
const hasContent = computed(() =>
    !!props.submission?.text_value
    || Object.keys(props.submission?.json_value ?? {}).length > 0
    || (props.submission?.documents.length ?? 0) > 0
)

const textLabel = computed(() => props.requirement.code === 'PHONE_NUMBER' ? 'Numéro de téléphone' : 'Valeur / référence')
const textPlaceholder = computed(() => props.requirement.code === 'PHONE_NUMBER' ? '+242 06 000 00 00' : 'Ex: numéro du document')

const formats = computed(() => props.requirement.validation_config?.acceptedFormats ?? ['pdf', 'jpg', 'jpeg', 'png'])
const accept = computed(() => formats.value.map((format) => `.${format}`).join(','))
const acceptLabel = computed(() => formats.value.map((format) => format.toUpperCase()).join(', '))

function patch(change: Partial<RequirementDraft>) {
    emit('update:modelValue', { ...props.modelValue, ...change })
}

function onFiles(event: Event) {
    const input = event.target as HTMLInputElement
    const selected = Array.from(input.files ?? [])
    input.value = ''
    fileError.value = ''

    const tooLarge = selected.filter((file) => file.size > KYC_MAX_FILE_SIZE)
    if (tooLarge.length) fileError.value = `Fichier(s) trop volumineux ignoré(s) : ${tooLarge.map((f) => f.name).join(', ')}`

    const valid = selected.filter((file) => file.size <= KYC_MAX_FILE_SIZE)
    if (valid.length) patch({ files: [...props.modelValue.files, ...valid] })
}

function removeFile(index: number) {
    patch({ files: props.modelValue.files.filter((_, i) => i !== index) })
}
</script>
