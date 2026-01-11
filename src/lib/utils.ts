// src/lib/utils.ts

// utils/error_utils.dart
export class LoginException extends Error {
    constructor(message: string = "Bad login or password, login to Fiebooth failed !") {
        super(message);
        this.name = "LoginException";
    }
}

// utils/image_utils.dart
// Note: En web, le File object est différent de dart:io. 
// Mais pour de la manipulation de string simple :
export function getFileName(name: string, extension: string): string {
    // Si extension n'a pas le point, on l'ajoute
    const ext = extension.startsWith('.') ? extension : `.${extension}`;
    return `${name}${ext}`;
}

// Petit helper pour simuler le délai réseau (optionnel mais utile pour tester les loaders)
export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));