import { useState, useEffect, useRef } from 'react';
import TrackPlayer, { usePlaybackState, State, useActiveTrack } from 'react-native-track-player';
import { setupPlayer } from '../services/trackPlayerService';
import { localDB } from '../database/localDB';

let globalLastCountedTrackId = null;
let globalTimer = null;

// 👇 El secreto para no perder el orden original nunca más
let originalQueueBackup = [];

export function useMusicPlayer() {
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const playbackState = usePlaybackState();
  const activeTrack = useActiveTrack();

  const isChangingTrack = useRef(false);
  const dummyRefForHotReload = useRef(null);

  useEffect(() => {
    async function init() {
      const isSetup = await setupPlayer();
      setIsPlayerReady(isSetup);
    }
    init();
  }, []);

  useEffect(() => {
    if (activeTrack?.id && activeTrack.id !== globalLastCountedTrackId) {
      if (globalTimer) clearTimeout(globalTimer);

      const trackId = activeTrack.id;
      globalTimer = setTimeout(async () => {
        try {
          const state = await TrackPlayer.getPlaybackState();
          if (state.state === State.Playing) {
            if (globalLastCountedTrackId !== trackId) {
              globalLastCountedTrackId = trackId;
              localDB.incrementPlayCount(trackId);
            }
          }
        } catch (e) {
          console.log('Error leyendo state en reproductor:', e);
        }
      }, 5000);
    }
  }, [activeTrack?.id]);

  const playSong = async (song, playlist = []) => {
    if (!isPlayerReady || isChangingTrack.current) return;

    try {
      isChangingTrack.current = true;
      const mode = localDB.getPlayMode();

      let tracks = playlist.map(s => ({
        id: s.id, url: s.url, title: s.title,
        artist: s.artist, album: s.album, artwork: s.coverUrl,
      }));

      // Siempre que inyectamos una lista nueva, guardamos el RESPALDO INTACTO
      if (tracks.length > 0) {
        originalQueueBackup = [...tracks];
      }

      await TrackPlayer.reset();

      if (mode === 'shuffle' && tracks.length > 1) {
        // Mezcla física para que el sistema orgánico fluya perfecto
        const targetIndex = tracks.findIndex(t => t.id === song.id);
        const targetSong = targetIndex > -1 ? tracks[targetIndex] : tracks[0];
        const others = tracks.filter(t => t.id !== targetSong.id);

        for (let i = others.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [others[i], others[j]] = [others[j], others[i]];
        }

        const shuffledTracks = [targetSong, ...others];
        await TrackPlayer.add(shuffledTracks);
        await TrackPlayer.skip(0);
      } else {
        // Inyección normal ordenada
        await TrackPlayer.add(tracks);
        const index = tracks.findIndex(s => s.id === song.id);
        if (index > -1) await TrackPlayer.skip(index);
      }

      await TrackPlayer.play();

    } catch (e) {
      console.error('❌ Error reproduciendo canción:', e);
    } finally {
      setTimeout(() => isChangingTrack.current = false, 400);
    }
  };

  // 👇 Nueva función para barajar o restaurar la lista sobre la marcha
  const toggleShuffleQueue = async (turnOnShuffle) => {
    try {
      const currentTrack = await TrackPlayer.getActiveTrack();
      if (!currentTrack || originalQueueBackup.length === 0) return;

      // 1. Capturamos en qué segundo exacto está la canción actualmente
      const progress = await TrackPlayer.getProgress();
      const currentPosition = progress.position;

      // 2. Reseteamos la cola (esto detiene la música)
      await TrackPlayer.reset();

      if (turnOnShuffle) {
        // Mezclamos respetando la que está sonando actualmente
        const others = originalQueueBackup.filter(t => t.id !== currentTrack.id);
        for (let i = others.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [others[i], others[j]] = [others[j], others[i]];
        }
        const shuffledTracks = [currentTrack, ...others];
        await TrackPlayer.add(shuffledTracks);
        // Nos aseguramos de enfocarnos en la primera canción (la actual)
        await TrackPlayer.skip(0);
      } else {
        // Le devolvemos el respaldo intacto y saltamos a donde estábamos
        await TrackPlayer.add(originalQueueBackup);
        const index = originalQueueBackup.findIndex(t => t.id === currentTrack.id);
        if (index > -1) await TrackPlayer.skip(index);
      }

      // 3. Restauramos el segundo exacto en el que estaba y le damos play
      await TrackPlayer.seekTo(currentPosition);
      await TrackPlayer.play();
    } catch (error) {
      console.log('Error alternando shuffle:', error);
    }
  };

  const togglePlayback = async () => {
    if (playbackState.state === State.Playing) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  };

  // Como la cola física vuelve a mandar, los botones retoman su lógica nativa simple
  const skipToNext = async () => {
    try {
      const queue = await TrackPlayer.getQueue();
      const currentIndex = await TrackPlayer.getActiveTrackIndex();
      if (queue && queue.length > 0) {
        if (currentIndex === queue.length - 1) {
          await TrackPlayer.skip(0);
        } else {
          await TrackPlayer.skipToNext();
        }
        await TrackPlayer.play();
      }
    } catch (e) { }
  };

  const skipToPrevious = async () => {
    try {
      const progress = await TrackPlayer.getProgress();
      if (progress.position > 3) {
        await TrackPlayer.seekTo(0);
        return;
      }
      const queue = await TrackPlayer.getQueue();
      const currentIndex = await TrackPlayer.getActiveTrackIndex();
      if (queue && queue.length > 0) {
        if (currentIndex === 0) {
          await TrackPlayer.skip(queue.length - 1);
        } else {
          await TrackPlayer.skipToPrevious();
        }
        await TrackPlayer.play();
      }
    } catch (e) { }
  };

  return {
    isPlayerReady,
    isPlaying: playbackState.state === State.Playing,
    activeTrack,
    playSong,
    togglePlayback,
    skipToNext,
    skipToPrevious,
    toggleShuffleQueue, // Exportamos nuestra nueva herramienta
  };
}