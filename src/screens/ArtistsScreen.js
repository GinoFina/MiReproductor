import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { localDB } from '../database/localDB';
import { Settings, Search, Users } from 'lucide-react-native';
import { useActiveTrack } from 'react-native-track-player';

export default function ArtistsScreen() {
  const navigation = useNavigation();
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const activeTrack = useActiveTrack();

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setSongs(localDB.getSongsLibrary() || []);
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    setSongs(localDB.getSongsLibrary() || []);
  }, []);

  const artists = useMemo(() => {
    const map = {};
    songs.forEach(song => {
      const artistName = song.artist || 'Desconocido';
      if (!map[artistName]) {
        map[artistName] = {
          id: artistName,
          name: artistName,
          songCount: 0,
          coverUrl: song.coverUrl,
        };
      }
      map[artistName].songCount += 1;
      if (!map[artistName].coverUrl && song.coverUrl) {
        map[artistName].coverUrl = song.coverUrl;
      }
    });

    let result = Object.values(map);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => a.name.toLowerCase().includes(q));
    }

    result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [songs, searchQuery]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Artistas</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsButton}>
          <Settings size={24} color="#f8fafc" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar artistas"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {artists.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No se encontraron artistas.</Text>
        </View>
      ) : (
        <FlatList
          data={artists}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.artistItem}
              onPress={() => navigation.navigate('ArtistDetail', { artist: item.name })}
            >
              {item.coverUrl ? (
                <Image source={{ uri: item.coverUrl }} style={styles.coverImage} />
              ) : (
                <View style={styles.placeholderCover}>
                  <Users size={24} color="#94a3b8" />
                </View>
              )}
              <View style={styles.artistInfo}>
                <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.songCount}>{item.songCount} {item.songCount === 1 ? 'canción' : 'canciones'}</Text>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 20, paddingTop: 10 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#f8fafc' },
  settingsButton: { padding: 8 },
  searchContainer: { paddingHorizontal: 20, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b',
    borderRadius: 24, paddingHorizontal: 16, height: 48,
    borderWidth: 1, borderColor: '#334155',
  },
  searchInput: { flex: 1, color: '#f8fafc', marginLeft: 12, fontSize: 16 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { color: '#94a3b8', fontSize: 18 },
  artistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  coverImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1e293b',
  },
  placeholderCover: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  artistName: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  songCount: {
    color: '#94a3b8',
    fontSize: 14,
  },
});
