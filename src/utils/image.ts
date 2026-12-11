/** Côté de la photo de profil enregistrée, en pixels. */
const AVATAR_SIZE = 256;
export const AVATAR_MAX_INPUT_BYTES = 5 * 1024 * 1024;
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Recadre l'image au centre en carré, la réduit et la convertit en JPEG (data URL, ~30 Ko) :
 * la photo reste légère pour être stockée avec le compte et renvoyée à chaque session.
 */
export async function resizeToAvatar(file: File): Promise<string> {
    if (!AVATAR_TYPES.includes(file.type)) throw new Error('Format non pris en charge : utilisez une image JPEG, PNG ou WebP.');
    if (file.size > AVATAR_MAX_INPUT_BYTES) throw new Error('Image trop volumineuse (5 Mo maximum).');

    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error("Impossible de lire cette image.");
    });
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = AVATAR_SIZE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error("Impossible de traiter l'image.");

    // fond blanc : un PNG transparent ne doit pas devenir noir en JPEG
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
    bitmap.close();

    return canvas.toDataURL('image/jpeg', 0.82);
}
