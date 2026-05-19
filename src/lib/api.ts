const MOCK_MODE = false;

// src/lib/api.ts
import { get } from "svelte/store";
import { config, isUserAdmin, photosList, selectedUser, user } from "./stores";
import {
    type ConfigModel,
    createEmptyConfig,
    type DownloadStatus,
    type UserModel,
} from "./types";
import { cookieUtils } from "./cookie";
import { getFileName, LoginException } from "./utils";

// L'adresse de ton API Python
export const API_BASE_URL = "http://192.168.41.10:5000";

const MOCK_DATA = {
    photos: [
        "photo_1.jpg",
        "photo_2.jpg",
        "photo_3.jpg",
        "photo_4.jpg",
        "photo_5.jpg",
    ],
    users: ["admin", "guest", "mariage", "anniversaire"],
    settings: {
        user_text: "Bienvenue au Fiebooth !",
        wifi_ssid: "Fiebooth_Wifi",
        wifi_password: "secretpassword",
        brightness: 0,
        contrast: 0,
        defaultBrightness: 0,
        defaultContrast: 0,
        useKeyboard: true,
    },
};

// --- Gestionnaire de requêtes générique (Le coeur de la gestion d'erreur) ---
async function fetchWrapper<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> {
    if (MOCK_MODE) {
        console.log(`[MOCK API] Call to ${endpoint}`);
        await new Promise((r) => setTimeout(r, 500)); // Simule un petit délai réseau (0.5s)

        // Simulation des réponses selon l'endpoint
        if (endpoint.includes("/images/all")) {
            return { photos: MOCK_DATA.photos } as any;
        }
        if (endpoint.includes("/images/currentuser")) {
            return { photos: MOCK_DATA.photos.slice(0, 2) } as any;
        }
        if (endpoint.includes("/images/user/")) {
            return { photos: MOCK_DATA.photos } as any;
        }
        if (endpoint === "/users/all") return { users: MOCK_DATA.users } as any;

        // Simulation des settings (ex: /setting/user_text)
        if (endpoint.includes("/setting/")) {
            const key = endpoint.split("/").pop();
            // @ts-ignore
            return { value: MOCK_DATA.settings[key] || null } as any;
        }

        // Par défaut on retourne null pour les actions (print, delete...)
        return null as T;
    } else {
        const url = `${API_BASE_URL}${endpoint}`;

        // Récupérer le token actuel
        const currentUser = get(user);
        const headers: HeadersInit = {
            ...options.headers as any || {},
        };

        // Auto-inject Authorization si token présent
        if (currentUser?.userToken) {
            headers["Authorization"] = `Bearer ${currentUser.userToken}`;
        }

        try {
            const response = await fetch(url, { ...options, headers });

            // Gestion fine des erreurs HTTP
            if (!response.ok) {
                if (response.status === 401) {
                    // Token expiré ou invalide -> Logout forcé
                    api.logout();
                    throw new Error(
                        "Session expirée. Veuillez vous reconnecter.",
                    );
                }
                if (response.status === 403) {
                    throw new Error("Accès refusé (Droits insuffisants).");
                }
                if (response.status === 404) {
                    throw new Error("Ressource introuvable.");
                }
                if (response.status >= 500) {
                    throw new Error("Erreur interne du serveur (RPi).");
                }

                // Essayer de lire le message d'erreur JSON du serveur
                try {
                    const errorBody = await response.json();
                    throw new Error(
                        errorBody.message || errorBody.error ||
                            `Erreur ${response.status}`,
                    );
                } catch (e) {
                    throw new Error(`Erreur HTTP ${response.status}`);
                }
            }

            // Si la réponse est vide (ex: 204 No Content), on retourne null
            if (response.status === 204) return null as T;

            // Gestion des réponses binaires (Blob) vs JSON
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                return await response.json();
            } else {
                // Pour les fichiers/blobs, on retourne le blob directement si besoin,
                // mais ici on suppose que fetchWrapper est pour du JSON majoritairement.
                // Les téléchargements sont gérés à part.
                return (await response.text()) as unknown as T;
            }
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            throw error; // On relance pour que l'UI puisse afficher l'erreur
        }
    }
}

// --- Le Controller API ---
export const api = {
    // --- AUTH ---
    login: async (username: string, password: string): Promise<UserModel> => {
        if (MOCK_MODE) {
            await new Promise((r) => setTimeout(r, 800)); // Délais artificiel
            const fakeUser: UserModel = {
                userName: username,
                userToken: "fake-jwt-token-12345",
                userLoginDate: new Date(),
                userIsAdmin: username === "admin",
                userIsGuest: username === "guest",
            };
            // Mise à jour des stores
            user.set(fakeUser);
            isUserAdmin.set(fakeUser.userIsAdmin || false);
            api.handleDefaultImagesList(fakeUser);
            return fakeUser;
        } else {
            const formData = new URLSearchParams();
            formData.append("username", username);
            formData.append("password", password);

            try {
                // Note: fetchWrapper gère JSON par défaut, mais ici on envoie du form-urlencoded
                const response = await fetch(`${API_BASE_URL}/token`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: formData,
                });

                if (!response.ok) throw new LoginException();

                const data = await response.json();

                const newUser: UserModel = {
                    userName: username, // L'API ne renvoie pas le username, on le garde
                    userToken: data.access_token,
                    userTokenType: data.token_type,
                    userLoginDate: new Date(),
                    userIsAdmin: username === "admin",
                    userIsGuest: username === "guest",
                };

                // Mise à jour des stores
                user.set(newUser);
                isUserAdmin.set(newUser.userIsAdmin || false);
                cookieUtils.saveUser(newUser);

                // Charger les données initiales
                api.handleDefaultImagesList(newUser);

                return newUser;
            } catch (e) {
                throw e;
            }
        }
    },

    logout: () => {
        cookieUtils.removeUser();
        user.set(null);
        isUserAdmin.set(false);
        photosList.set([]);
    },

    whoAmI: async (token: string): Promise<UserModel | null> => {
        // Cas particulier: on passe le token manuellement car l'utilisateur n'est pas encore dans le store
        try {
            const res = await fetch(`${API_BASE_URL}/users/me`, {
                headers: { "Authorization": `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Token invalid");

            const data = await res.json();
            const loadedUser: UserModel = {
                userName: data.username,
                userToken: token,
                userIsAdmin: data.username === "admin",
                userIsGuest: data.username === "guest",
            };

            user.set(loadedUser);
            isUserAdmin.set(loadedUser.userIsAdmin || false);
            api.handleDefaultImagesList(loadedUser);
            return loadedUser;
        } catch (e) {
            api.logout();
            return null;
        }
    },

    tryAutoLogin: async () => {
        const cookie = cookieUtils.getUser();
        if (cookie?.userToken) {
            const u = await api.whoAmI(cookie.userToken);
            if (u && cookie.userDate) {
                // On restaure la date du cookie si valide
                u.userLoginDate = new Date(cookie.userDate);
                user.set(u);
            }
        }
    },

    handleDefaultImagesList: (u: UserModel) => {
        if (u.userName === "admin") {
            selectedUser.set("all");
        } else {
            selectedUser.set(u.userName || "guest");
        }
        // Déclencher le chargement des photos
        api.updateImageList();
    },

    // --- PHOTOS ---

    getAllPhotoIds: async () => {
        const data = await fetchWrapper<{ photos: string[] }>("/images/all");
        return data.photos;
    },

    getUserCurrentPhotos: async () => {
        const data = await fetchWrapper<{ photos: string[] }>(
            "/images/currentuser",
        );
        return data.photos;
    },

    getPhotosByUser: async (username: string) => {
        const data = await fetchWrapper<{ photos: string[] }>(
            `/images/user/${username}`,
        );
        return data.photos;
    },

    updateImageList: async () => {
        // Logique complexe de updateImageList dans Flutter simplifiée ici
        const currentUser = get(user);
        const selUser = get(selectedUser);
        const isAdmin = get(isUserAdmin);

        let ids: string[] = [];

        try {
            if (selUser === "all" && isAdmin) {
                ids = await api.getAllPhotoIds();
            } else if (
                currentUser?.userIsGuest && selUser === currentUser.userName
            ) {
                ids = await api.getUserCurrentPhotos();
            } else if (selUser === currentUser?.userName || isAdmin) {
                ids = await api.getPhotosByUser(selUser);
            }
            photosList.set(ids);
        } catch (e) {
            console.error("Erreur chargement images", e);
            photosList.set([]); // Reset en cas d'erreur
        }
    },

    getPhotoUrl: (photoId: string) => {
        if (MOCK_MODE) return `https://placehold.co/600x400?text=${photoId}`;
        return `${API_BASE_URL}/image/${photoId}`;
    },

    getThumbnailUrl: (photoId: string) => {
        if (MOCK_MODE) return `https://placehold.co/200x200?text=${photoId}`;
        return `${API_BASE_URL}/image/thumbnail/${photoId}`;
    },

    deleteImage: async (imageId: string) => {
        await fetchWrapper(`/image/delete/${imageId}`, { method: "DELETE" });
        // Rafraichir la liste localement pour éviter un appel réseau inutile
        photosList.update((list) => list.filter((id) => id !== imageId));
    },

    deleteAllphotos: async () => {
        await fetchWrapper('/images/all', { method: 'DELETE' });
        // On vide la liste locale immédiatement pour que l'interface se mette à jour
        photosList.set([]);
    },

    deleteUserPhotos: async (username: string) => {
        await fetchWrapper(`/images/user/${username}`, { method: 'DELETE' });
        
        // Si on est en train de regarder les photos de cet utilisateur, on vide la liste
        const currentSelection = get(selectedUser);
        if (currentSelection === username) {
            photosList.set([]);
        }
    },

    // --- ACTIONS ---

    printImage: async (imageId: string) => {
        await fetchWrapper(`/print/${imageId}`, { method: "POST" });
    },

    rebootFiebooth: async () => {
        await fetchWrapper(`/reboot`);
    },

    printQrCodes: async () => {
        await fetchWrapper(`/printqr`, { method: "POST" });
    },

    // --- SETTINGS ---

    getSettings: async (): Promise<void> => {
        // En JS, Promise.all est plus propre que Future.wait
        // On récupère tout en parallèle
        try {
            const keys = [
                "user_text",
                "wifi_ssid",
                "wifi_password",
                "brightness",
                "contrast_default",
                "brightness_default",
                "use_keyboard",
                "contrast",
                "brightness_sampling",
                "brightness_max",
                "brightness_min",
                "contrast_sampling",
                "contrast_max",
                "contrast_min",
            ];

            // Astuce: on fait toutes les requêtes
            const promises = keys.map((k) =>
                fetchWrapper<{ value: any }>(`/setting/${k}`).then((r) => ({
                    key: k,
                    val: r.value,
                }))
            );
            const results = await Promise.all(promises);

            const newConfig = createEmptyConfig();

            // Mapping des résultats vers l'objet Config
            results.forEach(({ key, val }) => {
                if (key === "user_text") newConfig.userText = val;
                if (key === "wifi_ssid") newConfig.wifiSsid = val;
                if (key === "wifi_password") newConfig.wifiPassword = val;
                if (key === "brightness") newConfig.brightness = val;
                if (key === "contrast_default") newConfig.defaultContrast = val;
                if (key === "brightness_default") newConfig.defaultBrightness = val;
                if (key === "use_keyboard") newConfig.useKeyboard = val;
                if (key === "contrast") newConfig.contrast = val;
                if (key === "brightness_sampling") newConfig.brightnessStep = val;
                if (key === "brightness_max") newConfig.brightnessMax = val;
                if (key === "brightness_min") newConfig.brightnessMin = val;
                if (key === "contrast_sampling") newConfig.contrastStep = val;
                if (key === "contrast_max") newConfig.contrastMax = val;
                if (key === "contrast_min") newConfig.contrastMin = val;
            });

            config.set(newConfig);
        } catch (e) {
            console.error("Erreur chargement settings", e);
            throw e;
        }
    },

    setSetting: async (key: string, value: any) => {
        await fetchWrapper(`/setting/edit`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key, value }),
        });
    },

    saveAllSettings: async (newSettings: ConfigModel) => {
        // On sauvegarde tout inconditionnellement pour éviter les bugs de comparaison null vs 0
        const promises = [
            api.setSetting("user_text",          newSettings.userText),
            api.setSetting("wifi_ssid",           newSettings.wifiSsid),
            api.setSetting("contrast",            newSettings.contrast),
            api.setSetting("brightness",          newSettings.brightness),
            api.setSetting("contrast_default",    newSettings.defaultContrast),
            api.setSetting("brightness_default",  newSettings.defaultBrightness),
            api.setSetting("use_keyboard",        newSettings.useKeyboard),
            api.setSetting("brightness_sampling", newSettings.brightnessStep),
            api.setSetting("brightness_max",      newSettings.brightnessMax),
            api.setSetting("brightness_min",      newSettings.brightnessMin),
            api.setSetting("contrast_sampling",   newSettings.contrastStep),
            api.setSetting("contrast_max",        newSettings.contrastMax),
            api.setSetting("contrast_min",        newSettings.contrastMin),
        ];

        await Promise.all(promises);
        // Recharge les valeurs depuis la Pi pour confirmer ce qui a été écrit
        await api.getSettings();
    },

    // --- LOGS ---

    getLogs: async (): Promise<string> => {
        // Le wrapper gère JSON ou Text, ici on attend probablement du texte brut ou un JSON string
        const logs = await fetchWrapper<string>('/logs');
        return logs;
    },

    // --- USERS ---

    getUsersList: async () => {
        const data = await fetchWrapper<{ users: string[] }>("/users/all");
        return data.users;
    },

    createNewUser: async (username: string, password: string) => {
        await fetchWrapper("/users/new", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password, hashpassword: "" }),
        });
    },

    // --- DOWNLOADS & FILES ---

    // Télécharger un fichier binaire (Browser way)
    downloadFile: async (url: string, filename: string) => {
        const token = get(user)?.userToken;
        const headers: any = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error("Download failed");

        const blob = await res.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        a.remove();
    },

    downloadPhoto: async (photoId: string) => {
        await api.downloadFile(api.getPhotoUrl(photoId), photoId);
    },

    downloadVisitCard: async () => {
        await api.downloadFile(`${API_BASE_URL}/card`, "CarteDeVisite.jpg");
    },

    // Logique de téléchargement ZIP avec polling (remplace le Stream Flutter)
    startDownloadProcess: async (
        targetUser: string,
        onProgress: (status: DownloadStatus) => void,
    ) => {
        const getStatus = async () => {
            const res = await fetchWrapper<any>(
                `/images/download/${targetUser}/status`,
            );
            return {
                status: res.download_status,
                progress: res.download_progress,
                error: res.download_error,
            } as DownloadStatus;
        };

        // 1. Initial Check
        let status = await getStatus();
        onProgress(status);

        const poll = async () => {
            if (status.status === "DONE") return;

            status = await getStatus();
            onProgress(status);

            if (status.status === "UNZIPPED") {
                await fetchWrapper(`/images/compress/${targetUser}`); // Lance la compression
            } else if (status.status === "READY") {
                // Lance le téléchargement réel du ZIP
                await api.downloadFile(
                    `${API_BASE_URL}/images/download/${targetUser}`,
                    `photos_${targetUser}.zip`,
                );
                // Force le statut à DONE pour arrêter
                status.status = "DONE";
                status.progress = 100;
                onProgress(status);
                return;
            }

            if (status.status !== "DONE" && !status.error) {
                setTimeout(poll, 1000); // Réessayer dans 1s
            }
        };

        poll();
    },
    fetchImageBlobUrl: async (photoId: string, isThumbnail: boolean = true): Promise<string> => {
        
        // 1. GESTION DU MOCK
        // @ts-ignore
        if (typeof MOCK_MODE !== 'undefined' && MOCK_MODE) {
             const size = isThumbnail ? '200x200' : '600x400';
             return `https://placehold.co/${size}?text=${photoId}`;
        }

        // 2. CHOIX DE L'URL API
        const endpoint = isThumbnail 
            ? `/image/thumbnail/${photoId}` 
            : `/image/${photoId}`;
            
        const url = `${API_BASE_URL}${endpoint}`;

        // 3. RECUPERATION DU TOKEN
        const currentUser = get(user);
        const headers: HeadersInit = {};
        if (currentUser?.userToken) {
            headers['Authorization'] = `Bearer ${currentUser.userToken}`;
        }

        // 4. APPEL FETCH MANUEL (car fetchWrapper attend souvent du JSON)
        try {
            const response = await fetch(url, { headers });
            if (!response.ok) throw new Error("Image load failed");
            
            const blob = await response.blob();
            // Création de l'URL magique
            return URL.createObjectURL(blob); 
        } catch (e) {
            console.error(e);
            return ""; // Ou une image d'erreur par défaut
        }
    },
};
