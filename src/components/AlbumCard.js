import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Disc3 } from 'lucide-react-native';

export default function AlbumCard({ albumName, artistName, onPress }) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imagePlaceholder}>
        <Disc3 size={40} color="#94a3b8" />
      </View>
      <Text style={styles.albumName} numberOfLines={1}>{albumName}</Text>
      <Text style={styles.artistName} numberOfLines={1}>{artistName}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 150,
    marginRight: 16,
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  albumName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 4,
  },
  artistName: {
    fontSize: 12,
    color: '#94a3b8',
  },
});
