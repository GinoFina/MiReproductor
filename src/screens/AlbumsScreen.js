import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { localDB } from '../database/localDB';
import { Settings, Search, Disc3, ArrowDownAZ, ArrowUpAZ } from 'lucide-react-native';
import SortMenu from '../components/SortMenu';
import { useActiveTrack } from 'react-native-track-player';

export default function AlbumsScreen() {
  const navigation = useNavigation();
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('dateAdded');
  const [sortOrder, setSortOrder] = useState('desc');
  const [menuVisible, setMenuVisible] = useState(false);
  const activeTrack = useActiveTrack();

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setSongs(localDB.getSongsLibrary() || []);
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    setSongs(localDB.getSongsLibrary() || []);
    const prefs = localDB.getSortPreferences('AlbumsScreen');
    if (prefs) {
      setSortBy(prefs.sortBy || 'dateAdded');
      setSortOrder(prefs.sortOrder || 'desc');
    }
  }, []);

  const handleSortChange = (newSortBy) => {
    let newOrder = sortOrder;
    if (newSortBy === 'dateAdded' || newSortBy === 'playCount') newOrder = 'desc';
    else newOrder = 'asc';
    
    setSortBy(newSortBy);
    setSortOrder(newOrder);
    localDB.saveSortPreferences('AlbumsScreen', { sortBy: newSortBy, sortOrder: newOrder });
  };

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    localDB.saveSortPreferences('AlbumsScreen', { sortBy, sortOrder: newOrder });
  };

  const getSortLabel = () => {
    if (sortBy === 'nameAsc') return 'Nombre';
    if (sortBy === 'artistAsc') return 'Artista';
    if (sortBy === 'playCount') return 'Más escuchadas';
    return 'Más recientes';
  };

  const albums = useMemo(() => {
    const map = {};
    const playCounts = localDB.getPlayCounts() || {};

    songs.forEach(song => {
      const albumName = song.album || 'Desconocido';
      const artistName = song.artist || 'Desconocido';
      const key = `${albumName} - ${artistName}`;

      if (!map[key]) {
        map[key] = {
          id: key,
          name: albumName,
          artist: artistName,
          coverUrl: song.coverUrl,
          dateAdded: song.dateAdded || 0,
          playCount: 0,
        };
      }

      map[key].playCount += (playCounts[song.id] || 0);
      if ((song.dateAdded || 0) > map[key].dateAdded) {
        map[key].dateAdded = song.dateAdded;
      }
      if (!map[key].coverUrl && song.coverUrl) {
        map[key].coverUrl = song.coverUrl;
      }
    });

    let result = Object.values(map);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => a.name.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'nameAsc') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'artistAsc') {
        comparison = a.artist.localeCompare(b.artist);
        if (comparison === 0) comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'playCount') {
        comparison = a.playCount - b.playCount;
      } else {
        comparison = a.dateAdded - b.dateAdded;
        if (comparison === 0) {
          comparison = a.name.localeCompare(b.name);
        }
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [songs, searchQuery, sortBy, sortOrder]);

  const sortOptions = [
    { label: 'Más recientes', value: 'dateAdded' },
    { label: 'Más escuchadas', value: 'playCount' },
    { label: 'Nombre', value: 'nameAsc' },
    { label: 'Artista', value: 'artistAsc' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Álbumes</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsButton}>
          <Settings size={24} color="#f8fafc" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar álbumes"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity 
          style={styles.sortButton} 
          onPress={toggleSortOrder}
          onLongPress={() => setMenuVisible(true)}
        >
          {sortOrder === 'asc' ? (
            <ArrowUpAZ size={24} color="#f8fafc" />
          ) : (
            <ArrowDownAZ size={24} color="#f8fafc" />
          )}
          <Text style={styles.sortText}>{getSortLabel()}</Text>
        </TouchableOpacity>
      </View>

      <SortMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        options={sortOptions}
        currentSortBy={sortBy}
        onSelect={handleSortChange}
      />

      {albums.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No se encontraron álbumes.</Text>
        </View>
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.albumItem}
              onPress={() => navigation.navigate('AlbumDetail', { album: item.name, artist: item.artist })}
            >
              {item.coverUrl ? (
                <Image source={{ uri: item.coverUrl }} style={styles.coverImage} />
              ) : (
                <View style={styles.placeholderCover}>
                  <Disc3 size={24} color="#94a3b8" />
                </View>
              )}
              <View style={styles.albumInfo}>
                <Text style={styles.albumName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.albumArtist} numberOfLines={1}>{item.artist}</Text>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 20 }}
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
  sortButton: { flexDirection: 'row', alignItems: 'center', marginTop: 12, alignSelf: 'flex-start' },
  sortText: { color: '#f8fafc', marginLeft: 8, fontSize: 14, fontWeight: '500' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { color: '#94a3b8', fontSize: 18 },
  albumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  coverImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#1e293b',
  },
  placeholderCover: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  albumInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  albumName: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  albumArtist: {
    color: '#94a3b8',
    fontSize: 14,
  },
});
