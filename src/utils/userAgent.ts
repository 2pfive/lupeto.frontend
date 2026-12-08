/** Résumé lisible d'un user-agent : « Chrome sur Windows ». */
export function describeDevice(userAgent?: string | null): { browser: string; os: string; mobile: boolean } {
    const ua = userAgent ?? '';
    if (!ua) return { browser: 'Appareil inconnu', os: '', mobile: false };

    const browser =
        /Edg\//.test(ua) ? 'Edge' :
        /OPR\/|Opera/.test(ua) ? 'Opera' :
        /Firefox\//.test(ua) ? 'Firefox' :
        /Chrome\//.test(ua) ? 'Chrome' :
        /Safari\//.test(ua) ? 'Safari' :
        /curl|node|axios|postman/i.test(ua) ? 'Client API' : 'Navigateur';

    const os =
        /Windows/.test(ua) ? 'Windows' :
        /Android/.test(ua) ? 'Android' :
        /iPhone|iPad|iOS/.test(ua) ? 'iOS' :
        /Mac OS X|Macintosh/.test(ua) ? 'macOS' :
        /Linux/.test(ua) ? 'Linux' : '';

    return { browser, os, mobile: /Android|iPhone|iPad|Mobile/.test(ua) };
}
