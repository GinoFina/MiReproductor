import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Music } from 'lucide-react-native';

export default function SongItem({ song, onPress, onLongPress }) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
    >
      <View style={styles.iconContainer}>
        {song.coverUrl ? (
          <Image source={{ uri: song.coverUrl }} style={styles.coverImage} />
        ) : (
          <Music size={24} color="#f8fafc" />
        )}
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{song.artist} • {song.album}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, backgroundColor: '#0f172a' },
  iconContainer: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#334155', justifyContent: 'center', alignItems: 'center', marginRight: 16, overflow: 'hidden' },
  coverImage: { width: '100%', height: '100%' },
  textContainer: { flex: 1, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '600', color: '#f8fafc', marginBottom: 4 },
  artist: { fontSize: 14, color: '#94a3b8' },
});
