import { useState, useCallback } from 'react';
import { StorageAccessFramework, getInfoAsync } from 'expo-file-system/legacy';
import SafUtilsModule from '../../modules/my-module';
import { localDB } from '../database/localDB';

export function useAudioScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  const extractNameFromUri = (uri) => {
    try {
      const decoded = decodeURIComponent(uri);
      const parts = decoded.split('/');
      const lastPart = parts[parts.length - 1];
      if (lastPart.includes(':')) {
        const subParts = lastPart.split(':');
        const pathParts = subParts[1].split('/');
        return pathParts[pathParts.length - 1];
      }
      return lastPart;
    } catch (e) {
      return 'Desconocido';
    }
  };

  const scanLibrary = useCallback(async () => {
    const musicRoot = localDB.getMusicRootUri();
    const coversRoot = localDB.getCoversRootUri();

    if (!musicRoot) return [];

    setIsScanning(true);
    setProgress(0);

    const songsArray = [];

    try {
      console.log('--- INICIANDO MAPEO DE PORTADAS ---');
      const coversMap = {};

      if (coversRoot) {
        try {
          const coverArtistUris = await StorageAccessFramework.readDirectoryAsync(coversRoot);
          for (const cArtistUri of coverArtistUris) {
            const cArtistName = extractNameFromUri(cArtistUri);
            coversMap[cArtistName] = {};

            const coverAlbumUris = await StorageAccessFramework.readDirectoryAsync(cArtistUri);
            for (const cAlbumUri of coverAlbumUris) {
              const cAlbumName = extractNameFromUri(cAlbumUri);

              const images = await StorageAccessFramework.readDirectoryAsync(cAlbumUri);

              // Chusmeamos qué archivos ve realmente Android
              const nombresDeArchivos = images.map(imgUri => extractNameFromUri(imgUri));
              console.log(`  └─ Álbum: "${cAlbumName}" -> Archivos encontrados:`, nombresDeArchivos);

              // Intentamos buscar por extensión decodificada
              let coverImage = images.find(uri => {
                const name = extractNameFromUri(uri).toLowerCase();
                return name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png');
              });

              // PLAN B: Si la extensión está oculta pero hay un archivo, lo tomamos por la fuerza.
              if (!coverImage && images.length > 0) {
                coverImage = images[0];
              }

              if (coverImage) {
                coversMap[cArtistName][cAlbumName] = coverImage;
                console.log(`     ✔️ Foto asignada correctamente.`);
              } else {
                console.log(`     ❌ Carpeta vacía.`);
              }
            }
          }
        } catch (e) {
          console.log('Error armando mapa de portadas', e);
        }
      }
      console.log('--- FIN DEL MAPEO DE PORTADAS ---');

      // Escaneo de Música
      const artistUris = await StorageAccessFramework.readDirectoryAsync(musicRoot);
      let artistCount = 0;

      for (const artistUri of artistUris) {
        artistCount++;
        setProgress(Math.floor((artistCount / artistUris.length) * 100));

        if (artistUri.endsWith('.mp3')) continue;
        const artistName = extractNameFromUri(artistUri);

        try {
          const albumUris = await StorageAccessFramework.readDirectoryAsync(artistUri);
          for (const albumUri of albumUris) {
            if (albumUri.endsWith('.mp3')) continue;
            const albumName = extractNameFromUri(albumUri);

            // Cruzamos los datos al instante
            const finalCoverUri = coversMap[artistName]?.[albumName] || null;

            try {
              const fileUris = await StorageAccessFramework.readDirectoryAsync(albumUri);
              for (const fileUri of fileUris) {
                if (fileUri.endsWith('.mp3') || fileUri.endsWith('.m4a') || fileUri.endsWith('.flac')) {
                  const fileName = extractNameFromUri(fileUri);
                  
                  let durationInSeconds = 0;
                  // Iniciamos en 0. Si Android nos da la fecha real, la pisamos.
                  let fileDateAdded = 0; 
                  
                  try {
                    const fileInfo = await getInfoAsync(fileUri);
                    if (fileInfo.exists) {
                      if (fileInfo.size) {
                        durationInSeconds = Math.floor(fileInfo.size / 24000);
                      }
                      
                      // Verificamos si Android nos entregó la fecha real a través del SAF
                      if (fileInfo.modificationTime) {
                        fileDateAdded = Math.floor(fileInfo.modificationTime * 1000);
                        console.log(`✔️ Fecha obtenida de Expo para ${fileName}:`, new Date(fileDateAdded).toLocaleString());
                      } else {
                        try {
                          const mtime = await SafUtilsModule.getModificationTime(fileUri);
                          if (mtime > 0) {
                            fileDateAdded = mtime;
                            console.log(`✔️ Fecha obtenida del Módulo Nativo para ${fileName}:`, new Date(fileDateAdded).toLocaleString());
                          } else {
                            fileDateAdded = Date.now();
                            console.log(`⚠️ Fecha OCULTA para ${fileName}. Usando Date.now()`);
                          }
                        } catch (err) {
                          fileDateAdded = Date.now();
                          console.log(`⚠️ Módulo Nativo falló para ${fileName}. Usando Date.now()`, err);
                        }
                      }
                    }
                  } catch (infoErr) {
                    console.log('No se pudo obtener info de', fileName, infoErr);
                  }

                  songsArray.push({
                    id: fileUri,
                    title: fileName.replace(/\.[^/.]+$/, ""),
                    artist: artistName,
                    album: albumName,
                    url: fileUri,
                    coverUrl: finalCoverUri, // Asignación de la foto
                    dateAdded: fileDateAdded,
                    duration: durationInSeconds,
                  });
                }
              }
            } catch (err) {
              console.log('Skipping file (not album dir)', albumUri);
            }
          }
        } catch (err) {
          console.log('Skipping file (not artist dir)', artistUri);
        }
      }

      localDB.saveSongsLibrary(songsArray);
    } catch (error) {
      console.error('Error scanning library:', error);
    } finally {
      setIsScanning(false);
      setProgress(100);
    }

    return songsArray;
  }, []);

  return { scanLibrary, isScanning, progress };
}