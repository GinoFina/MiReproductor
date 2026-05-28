import { MMKV } from 'react-native-mmkv';

// Inicializar la instancia de MMKV
export const storage = new MMKV();

// Claves de almacenamiento
export const STORAGE_KEYS = {
  MUSIC_ROOT_URI: 'musicRootUri',
  COVERS_ROOT_URI: 'coversRootUri',
  SONGS_LIBRARY: 'songsLibrary',
  PLAYLISTS: 'playlists',
  PLAY_COUNTS: 'playCounts',
  SORT_PREFERENCES: 'sortPreferences',
};

// Métodos de utilidad para la base de datos
export const localDB = {
  // Rutas
  saveMusicRootUri: (uri) => storage.set(STORAGE_KEYS.MUSIC_ROOT_URI, uri),
  getMusicRootUri: () => storage.getString(STORAGE_KEYS.MUSIC_ROOT_URI),
  saveCoversRootUri: (uri) => storage.set(STORAGE_KEYS.COVERS_ROOT_URI, uri),
  getCoversRootUri: () => storage.getString(STORAGE_KEYS.COVERS_ROOT_URI),

  // Librería de canciones
  saveSongsLibrary: (songsArray) => {
    storage.set(STORAGE_KEYS.SONGS_LIBRARY, JSON.stringify(songsArray));
  },
  getSongsLibrary: () => {
    const data = storage.getString(STORAGE_KEYS.SONGS_LIBRARY);
    return data ? JSON.parse(data) : [];
  },

  // Playlists
  savePlaylists: (playlistsArray) => {
    storage.set(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlistsArray));
  },
  getPlaylists: () => {
    const data = storage.getString(STORAGE_KEYS.PLAYLISTS);
    return data ? JSON.parse(data) : [];
  },
  createPlaylist: (name) => {
    const playlists = localDB.getPlaylists();
    const newPlaylist = {
      id: `pl_${Date.now()}`,
      name,
      songIds: [],
      createdAt: Date.now(),
    };
    playlists.push(newPlaylist);
    localDB.savePlaylists(playlists);
    return newPlaylist;
  },
  renamePlaylist: (playlistId, newName) => {
    const playlists = localDB.getPlaylists();
    const idx = playlists.findIndex(p => p.id === playlistId);
    if (idx !== -1) {
      playlists[idx].name = newName;
      localDB.savePlaylists(playlists);
    }
  },
  deletePlaylist: (playlistId) => {
    const playlists = localDB.getPlaylists().filter(p => p.id !== playlistId);
    localDB.savePlaylists(playlists);
  },
  addSongToPlaylist: (playlistId, songId) => {
    const playlists = localDB.getPlaylists();
    const idx = playlists.findIndex(p => p.id === playlistId);
    if (idx !== -1 && !playlists[idx].songIds.includes(songId)) {
      playlists[idx].songIds.push(songId);
      localDB.savePlaylists(playlists);
    }
  },
  removeSongFromPlaylist: (playlistId, songId) => {
    const playlists = localDB.getPlaylists();
    const idx = playlists.findIndex(p => p.id === playlistId);
    if (idx !== -1) {
      playlists[idx].songIds = playlists[idx].songIds.filter(id => id !== songId);
      localDB.savePlaylists(playlists);
    }
  },

  // Conteo de reproducciones
  getPlayCounts: () => {
    const data = storage.getString(STORAGE_KEYS.PLAY_COUNTS);
    return data ? JSON.parse(data) : {};
  },
  incrementPlayCount: (songId) => {
    const counts = localDB.getPlayCounts();
    counts[songId] = (counts[songId] || 0) + 1;
    storage.set(STORAGE_KEYS.PLAY_COUNTS, JSON.stringify(counts));
  },
  getPlayCount: (songId) => {
    const counts = localDB.getPlayCounts();
    return counts[songId] || 0;
  },

  savePlayMode: (mode) => storage.set('playMode', mode),
  getPlayMode: () => storage.getString('playMode') || 'off',

  // Preferencias de ordenamiento por pantalla
  saveSortPreferences: (screen, preferences) => {
    const allPrefs = localDB.getAllSortPreferences();
    allPrefs[screen] = preferences;
    storage.set(STORAGE_KEYS.SORT_PREFERENCES, JSON.stringify(allPrefs));
  },
  getSortPreferences: (screen) => {
    const allPrefs = localDB.getAllSortPreferences();
    return allPrefs[screen] || null;
  },
  getAllSortPreferences: () => {
    const data = storage.getString(STORAGE_KEYS.SORT_PREFERENCES);
    return data ? JSON.parse(data) : {};
  },

  clearAll: () => storage.clearAll(),
};
