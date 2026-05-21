import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Play, Pause, SkipForward } from 'lucide-react-native';

export default function PlayerBottomBar({ currentSong, isPlaying, onPlayPause, onNext, onPress }) {
  if (!currentSong) return null;

  // 💡 EL ARREGLO: Buscamos en 'artwork' (TrackPlayer) o en 'coverUrl' (Base de datos)
  const imageUri = currentSong.artwork || currentSong.coverUrl;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.artworkContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.artwork} />
        ) : (
          <View style={[styles.artwork, styles.artworkPlaceholder]}>
            <Text style={styles.artworkPlaceholderText}>{currentSong.title?.[0]}</Text>
          </View>
        )}
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
      </View>
      <View style={styles.controlsContainer}>
        <TouchableOpacity onPress={onPlayPause} style={styles.controlButton}>
          {isPlaying ? (
            <Pause size={24} color="#f8fafc" fill="#f8fafc" />
          ) : (
            <Play size={24} color="#f8fafc" fill="#f8fafc" />
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={onNext} style={styles.controlButton}>
          <SkipForward size={24} color="#f8fafc" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    backgroundColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginBottom: 8,
    borderRadius: 8,
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  artworkContainer: {
    marginRight: 12,
  },
  artwork: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  artworkPlaceholder: {
    backgroundColor: '#475569',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artworkPlaceholderText: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
    color: '#cbd5e1',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    padding: 8,
    marginLeft: 4,
  },
});