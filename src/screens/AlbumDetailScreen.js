import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, Disc3, ArrowDownAZ, ArrowUpAZ } from 'lucide-react-native';
import { localDB } from '../database/localDB';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import SongItem from '../components/SongItem';
import SortMenu from '../components/SortMenu';
import { useActiveTrack } from 'react-native-track-player';

export default function AlbumDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { album, artist } = route.params;
  const [songs, setSongs] = useState([]);
  const [sortBy, setSortBy] = useState('dateAdded');
  const [sortOrder, setSortOrder] = useState('desc');
  const [menuVisible, setMenuVisible] = useState(false);
  const { playSong } = useMusicPlayer();
  const activeTrack = useActiveTrack();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const allSongs = localDB.getSongsLibrary() || [];
    setSongs(allSongs.filter(s =>
      (s.album || 'Desconocido') === album &&
      (s.artist || 'Desconocido') === artist
    ));
    const prefs = localDB.getSortPreferences('AlbumDetailScreen');
    if (prefs) {
      setSortBy(prefs.sortBy || 'dateAdded');
      setSortOrder(prefs.sortOrder || 'desc');
    }
  }, [album, artist]);

  const handleSortChange = (newSortBy) => {
    let newOrder = sortOrder;
    if (newSortBy === 'dateAdded' || newSortBy === 'playCount') newOrder = 'desc';
    else newOrder = 'asc';
    
    setSortBy(newSortBy);
    setSortOrder(newOrder);
    localDB.saveSortPreferences('AlbumDetailScreen', { sortBy: newSortBy, sortOrder: newOrder });
  };

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    localDB.saveSortPreferences('AlbumDetailScreen', { sortBy, sortOrder: newOrder });
  };

  const getSortLabel = () => {
    if (sortBy === 'nameAsc') return 'Nombre';
    if (sortBy === 'playCount') return 'Más escuchadas';
    return 'Más recientes';
  };

  const sortedSongs = useMemo(() => {
    let result = [...songs];
    const counts = sortBy === 'playCount' ? localDB.getPlayCounts() : {};

    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'nameAsc') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'artistAsc') {
        comparison = a.artist.localeCompare(b.artist);
        if (comparison === 0) comparison = (a.album || '').localeCompare(b.album || '');
        if (comparison === 0) comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'playCount') {
        comparison = (counts[a.id] || 0) - (counts[b.id] || 0);
      } else {
        comparison = (a.dateAdded || 0) - (b.dateAdded || 0);
        if (comparison === 0) {
          comparison = a.title.localeCompare(b.title);
        }
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [songs, sortBy, sortOrder]);

  const sortOptions = [
    { label: 'Más recientes', value: 'dateAdded' },
    { label: 'Más escuchadas', value: 'playCount' },
    { label: 'Nombre', value: 'nameAsc' },
  ];

  const coverUrl = songs.length > 0 ? songs.find(s => s.coverUrl)?.coverUrl : null;

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color="#f8fafc" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.sortButton} 
            onPress={toggleSortOrder}
            onLongPress={() => setMenuVisible(true)}
          >
            <Text style={styles.sortText}>{getSortLabel()}</Text>
            {sortOrder === 'asc' ? (
              <ArrowUpAZ size={24} color="#f8fafc" style={{ marginLeft: 6 }} />
            ) : (
              <ArrowDownAZ size={24} color="#f8fafc" style={{ marginLeft: 6 }} />
            )}
          </TouchableOpacity>
        </View>

        <SortMenu
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          options={sortOptions}
          currentSortBy={sortBy}
          onSelect={handleSortChange}
          menuStyle={{ top: 60, left: undefined, right: 20 }}
        />

        <View style={styles.albumHeaderInfo}>
          {coverUrl ? (
            <Image source={{ uri: coverUrl }} style={styles.coverImage} />
          ) : (
            <View style={styles.placeholderCover}>
              <Disc3 size={48} color="#94a3b8" />
            </View>
          )}
          <Text style={styles.albumName} numberOfLines={2}>{album}</Text>
          <Text style={styles.artistName} numberOfLines={1}>{artist}</Text>
          <Text style={styles.songCount}>{songs.length} canciones</Text>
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
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 20 }}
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8
  },
  backButton: { padding: 4 },
  sortButton: { flexDirection: 'row', alignItems: 'center' },
  sortText: { color: '#f8fafc', fontSize: 14, fontWeight: '500' },
  albumHeaderInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    marginBottom: 10
  },
  coverImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: '#1e293b'
  },
  placeholderCover: {
    width: 150,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  albumName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f8fafc',
    textAlign: 'center',
    marginBottom: 4,
  },
  artistName: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  songCount: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  }
});
