<template>
    <div ref="containerEl" class="relative">
        <button type="button" tabindex="-1" aria-hidden="true" :class="disabled ? 'opacity-50' : ''"
            class="pointer-events-none w-full flex items-center justify-center gap-2 text-xs font-semibold text-main border border-default rounded-xs py-2.5">
            <svg width="15" height="15" viewBox="0 0 48 48">
                <path fill="#FFC107"
                    d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z" />
                <path fill="#FF3D00"
                    d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 7 29.5 5 24 5 16.3 5 9.7 9.3 6.3 14.7z" />
                <path fill="#4CAF50"
                    d="M24 43.5c5.4 0 10.3-1.8 14-5.6l-6.5-5.5c-2 1.5-4.6 2.6-7.5 2.6-5.2 0-9.6-3.3-11.3-7.9l-6.6 5.1C9.6 39.1 16.3 43.5 24 43.5z" />
                <path fill="#1976D2"
                    d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.3-4.1 5.7l6.5 5.5C41.5 36.4 43.5 30.9 43.5 24c0-1.2-.1-2.4-.4-3.5z" />
            </svg>
            {{ label }}
        </button>

        <!-- Bouton Google réel, invisible, superposé pour recevoir le clic (GSI n'autorise pas les clics simulés sur son iframe) -->
        <div ref="googleButtonEl" :class="disabled ? 'pointer-events-none' : ''"
            class="absolute inset-0 opacity-0 overflow-hidden rounded-xs"></div>
    </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

interface GoogleCredentialResponse {
    credential?: string;
}

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (config: {
                        client_id: string;
                        callback: (response: GoogleCredentialResponse) => void;
                    }) => void;
                    renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
                };
            };
        };
    }
}

const { label, disabled = false } = defineProps<{ label: string; disabled?: boolean }>();

const emit = defineEmits<{
    (e: 'credential', idToken: string): void;
    (e: 'error', message: string): void;
}>();

const containerEl = ref<HTMLElement | null>(null);
const googleButtonEl = ref<HTMLElement | null>(null);

let resizeObserver: ResizeObserver | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let initialized = false;

function handleCredentialResponse(response: GoogleCredentialResponse) {
    if (!response.credential) {
        emit('error', 'Aucun jeton Google reçu');
        return;
    }
    emit('credential', response.credential);
}

function renderGoogleButton() {
    if (!window.google || !googleButtonEl.value || !containerEl.value) return;

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
    if (!clientId) {
        emit('error', 'VITE_GOOGLE_CLIENT_ID manquant');
        return;
    }

    if (!initialized) {
        window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
        });
        initialized = true;
    }

    googleButtonEl.value.innerHTML = '';
    const width = Math.round(containerEl.value.getBoundingClientRect().width) || 320;

    window.google.accounts.id.renderButton(googleButtonEl.value, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        width,
    });
}

onMounted(() => {
    if (window.google) {
        renderGoogleButton();
    } else {
        pollTimer = setInterval(() => {
            if (window.google) {
                if (pollTimer) clearInterval(pollTimer);
                renderGoogleButton();
            }
        }, 150);
        setTimeout(() => {
            if (pollTimer) clearInterval(pollTimer);
        }, 10000);
    }

    if (containerEl.value && 'ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(() => renderGoogleButton());
        resizeObserver.observe(containerEl.value);
    }
});

onBeforeUnmount(() => {
    if (pollTimer) clearInterval(pollTimer);
    resizeObserver?.disconnect();
});
</script>
