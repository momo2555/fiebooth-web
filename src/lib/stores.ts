// src/lib/stores.ts
import { writable } from 'svelte/store';
import { type UserModel, type ConfigModel, createEmptyConfig } from './types';

// utils/global_utils.dart -> Globals

// États simples
export const commandPopupOn = writable<boolean>(false);
export const homeIndex = writable<number>(0);
export const isUserAdmin = writable<boolean>(false);
export const goToKart = writable<boolean>(false);
export const connexionWait = writable<boolean>(false);

// Données utilisateur et config
export const user = writable<UserModel | null>(null);
export const config = writable<ConfigModel>(createEmptyConfig());
export const selectedUser = writable<string>("all");

// Liste des photos (ValueNotifier<List<String>>)
export const photosList = writable<string[]>([]);

// Structure pour définir un bouton de dialogue
export interface DialogAction {
    title: string;
    action: () => void;
    style?: 'light' | 'dark'; // Pour remplacer squaredLight/squaredDark
}

// Structure des données de la pop-up
export interface DialogData {
    title: string;
    content: string; // Ou du HTML si besoin
    leftButton?: DialogAction;
    rightButton?: DialogAction;
    isOpen: boolean;
}

// Le store qui contrôle l'affichage des dialogues
export const dialogStore = writable<DialogData>({
    title: '',
    content: '',
    isOpen: false
});

// Fonctions helpers pour imiter tes fonctions Flutter
export const dialogUtils = {
    showSimple: (title: string, content: string, left?: DialogAction, right?: DialogAction) => {
        dialogStore.set({
            title,
            content,
            leftButton: left,
            rightButton: right,
            isOpen: true
        });
    },
    
    showInfo: (title: string, content: string) => {
        dialogStore.set({
            title,
            content,
            rightButton: { title: "Okay", action: () => dialogUtils.close(), style: 'light' },
            isOpen: true
        });
    },

    showConfirm: (title: string, content: string, onConfirm: () => void) => {
        dialogStore.set({
            title,
            content,
            leftButton: { title: "Annuler", action: () => dialogUtils.close(), style: 'dark' },
            rightButton: { title: "Confirmer", action: () => { onConfirm(); dialogUtils.close(); }, style: 'light' },
            isOpen: true
        });
    },

    close: () => {
        dialogStore.update(d => ({ ...d, isOpen: false }));
    }
};