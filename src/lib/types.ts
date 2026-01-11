// src/lib/types.ts

// models/config_model.dart
export interface ConfigModel {
  userText: string | null;
  useKeyboard: boolean | null;
  wifiSsid: string | null;
  wifiPassword: string | null;
  contrast: number | null;
  brightness: number | null;
  defaultBrightness: number | null;
  defaultContrast: number | null;
}

// Fonction utilitaire pour créer une config vide (remplace ConfigModel.empty())
export const createEmptyConfig = (): ConfigModel => ({
  userText: null,
  useKeyboard: null,
  wifiSsid: null,
  wifiPassword: null,
  contrast: null,
  brightness: null,
  defaultBrightness: null,
  defaultContrast: null,
});

// models/download_status.dart
export interface DownloadStatus {
  status: string;
  progress: number;
  error: string;
}

// models/user_model.dart
export interface UserModel {
  userToken?: string; // le ? remplace le constructeur nullable
  userName?: string;
  userPassword?: string;
  userTokenType?: string;
  userLoginDate?: Date;
  userIsAdmin?: boolean;
  userIsGuest?: boolean;
}