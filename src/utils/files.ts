import { File, FileImage, FileText } from 'lucide-vue-next';
import type { Component } from 'vue';

export interface FileKind {
    label: string;
    icon: Component;
    /** Classes de la pastille d'icône. */
    tone: string;
}

/** Type affiché à la place du nom d'origine du fichier, déduit de son type MIME. */
export function fileKind(mimetype?: string): FileKind {
    const mime = (mimetype ?? '').toLowerCase();
    if (mime.startsWith('image/')) {
        const format = mime.slice(6).replace('jpeg', 'jpg').replace('svg+xml', 'svg').toUpperCase();
        return { label: `Image ${format}`.trim(), icon: FileImage, tone: 'bg-[var(--color-primary-soft)] text-primary' };
    }
    if (mime === 'application/pdf') return { label: 'Document PDF', icon: FileText, tone: 'bg-error-soft text-error' };
    return { label: 'Fichier', icon: File, tone: 'bg-[var(--color-border-light)] text-muted' };
}

/** 1 258 291 -> « 1,2 Mo ». */
export function formatFileSize(bytes?: number): string {
    if (!bytes || bytes < 0) return '';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
    return `${(bytes / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}
