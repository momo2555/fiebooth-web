// src/lib/cookie.ts
import type { UserModel } from './types';

const COOKIE_NAME = 'fbusrtkn';

export const cookieUtils = {
    saveUser: (user: UserModel) => {
        if (!user.userToken) return;
        
        const data = {
            userToken: user.userToken,
            userDate: user.userLoginDate ? new Date(user.userLoginDate).toISOString() : new Date().toISOString()
        };
        
        // Expire dans 1 jour (comme ton code Flutter)
        const date = new Date();
        date.setTime(date.getTime() + (1 * 24 * 60 * 60 * 1000));
        
        document.cookie = `${COOKIE_NAME}=${JSON.stringify(data)}; expires=${date.toUTCString()}; path=/`;
    },

    getUser: (): { userToken: string, userDate: string } | null => {
        const nameEQ = `${COOKIE_NAME}=`;
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) {
                try {
                    return JSON.parse(c.substring(nameEQ.length));
                } catch (e) {
                    console.error("Cookie parsing error", e);
                    return null;
                }
            }
        }
        return null;
    },

    removeUser: () => {
        document.cookie = `${COOKIE_NAME}=; Max-Age=-99999999; path=/`;
    }
};