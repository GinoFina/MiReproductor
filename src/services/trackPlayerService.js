import TrackPlayer, { Event, Capability, RepeatMode } from 'react-native-track-player';

let setupPromise = null;

export async function setupPlayer() {
  if (setupPromise) {
    return setupPromise;
  }

  setupPromise = (async () => {
    let isSetup = false;

    try {
      await TrackPlayer.getActiveTrackIndex();
      // Si ya estaba iniciado (por recargas rápidas), aseguramos el modo bucle
      await TrackPlayer.setRepeatMode(RepeatMode.Queue);
      isSetup = true;
    } catch (e) {
      try {
        await TrackPlayer.setupPlayer();
        await TrackPlayer.updateOptions({
          stopWithApp: true,
          capabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
          ],
          compactCapabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
          ],
        });

        // 👇 ESTA ES LA MAGIA: Le decimos al reproductor nativo que repita la lista por defecto
        await TrackPlayer.setRepeatMode(RepeatMode.Queue);

        isSetup = true;
      } catch (initError) {
        if (initError.message && initError.message.includes('already initialized')) {
          await TrackPlayer.setRepeatMode(RepeatMode.Queue);
          isSetup = true;
        } else if (initError.message && initError.message.includes('app must be in the foreground')) {
          console.log('Esperando a que la app vuelva al primer plano (foreground)...');
          // Retry setup after 500ms delay for hot reloads on Android
          await new Promise(resolve => setTimeout(resolve, 500));
          try {
            await TrackPlayer.setupPlayer();
            await TrackPlayer.updateOptions({
              stopWithApp: true,
              capabilities: [
                Capability.Play, Capability.Pause, Capability.SkipToNext, Capability.SkipToPrevious, Capability.SeekTo,
              ],
              compactCapabilities: [
                Capability.Play, Capability.Pause, Capability.SkipToNext,
              ],
            });
            await TrackPlayer.setRepeatMode(RepeatMode.Queue);
            isSetup = true;
          } catch (retryError) {
             console.error('Error al iniciar TrackPlayer en el reintento:', retryError);
          }
        } else {
          console.error('Error al iniciar TrackPlayer:', initError);
        }
      }
    }

    return isSetup;
  })();

  return setupPromise;
}

export async function playbackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
  TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  TrackPlayer.addEventListener(Event.RemoteSeek, ({ position }) => TrackPlayer.seekTo(position));
}