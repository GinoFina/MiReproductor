import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, ArrowDownAZ } from 'lucide-react-native';
import { localDB } from '../database/localDB';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import SongItem from '../components/SongItem';
import { useActiveTrack } from 'react-native-track-player';

export default function ArtistDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { artist } = route.params;
  const [songs, setSongs] = useState([]);
  const [sortBy, setSortBy] = useState('dateAdded');
  const { playSong } = useMusicPlayer();
  const activeTrack = useActiveTrack();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const allSongs = localDB.getSongsLibrary() || [];
    setSongs(allSongs.filter(s => (s.artist || 'Desconocido') === artist));
  }, [artist]);

  const toggleSort = () => {
    const order = ['dateAdded', 'nameAsc', 'artistAsc', 'playCount'];
    const next = order[(order.indexOf(sortBy) + 1) % order.length];
    setSortBy(next);
  };

  const getSortLabel = () => {
    if (sortBy === 'nameAsc') return 'Nombre (A-Z)';
    if (sortBy === 'artistAsc') return 'Álbum';
    if (sortBy === 'playCount') return 'Más escuchadas';
    return 'Más recientes';
  };

  const sortedSongs = useMemo(() => {
    let result = [...songs];
    const counts = sortBy === 'playCount' ? localDB.getPlayCounts() : {};

    result.sort((a, b) => {
      if (sortBy === 'nameAsc') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'artistAsc') {
        const artistCompare = a.artist.localeCompare(b.artist);
        if (artistCompare !== 0) return artistCompare;
        const albumCompare = (a.album || '').localeCompare(b.album || '');
        if (albumCompare !== 0) return albumCompare;
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'playCount') {
        return (counts[b.id] || 0) - (counts[a.id] || 0);
      } else {
        return (b.dateAdded || 0) - (a.dateAdded || 0);
      }
    });

    return result;
  }, [songs, sortBy]);

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color="#f8fafc" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>{artist}</Text>
            <Text style={styles.songCount}>{songs.length} canciones</Text>
          </View>
          <TouchableOpacity style={styles.sortButton} onPress={toggleSort}>
            <Text style={styles.sortText} numberOfLines={1}>{getSortLabel()}</Text>
            <ArrowDownAZ size={20} color="#f8fafc" style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={sortedSongs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SongItem
              song={item}
              onPress={() => {
                playSong(item, sortedSongs);
                navigation.navigate('Player');
              }}
            />
          )}
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 20, paddingTop: 10 }}
        />
      </SafeAreaView>
      <View style={{ height: insets.bottom, backgroundColor: '#1e293b' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#0f172a' },
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 16, height: 60,
    borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  backButton: { position: 'absolute', left: 16, zIndex: 1, padding: 4 },
  headerTitleContainer: { alignItems: 'center', marginHorizontal: 40 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#f8fafc', textAlign: 'center' },
  songCount: { fontSize: 12, color: '#94a3b8', marginTop: 2, textAlign: 'center' },
  sortButton: { position: 'absolute', right: 16, zIndex: 1, flexDirection: 'row', alignItems: 'center', maxWidth: 100 },
  sortText: { color: '#f8fafc', fontSize: 12, fontWeight: '500', flexShrink: 1 },
});
