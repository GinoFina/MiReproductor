import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { localDB } from '../database/localDB';
import { useAudioScanner } from '../hooks/useAudioScanner';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import SongItem from '../components/SongItem';
import SortMenu from '../components/SortMenu';
import { Settings, Search, ArrowDownAZ, ArrowUpAZ } from 'lucide-react-native';
import { useActiveTrack } from 'react-native-track-player';

export default function SongsScreen() {
  const navigation = useNavigation();
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('dateAdded');
  const [sortOrder, setSortOrder] = useState('desc');
  const [menuVisible, setMenuVisible] = useState(false);
  const { scanLibrary, isScanning, progress } = useAudioScanner();
  const { playSong } = useMusicPlayer();
  const activeTrack = useActiveTrack();

  useEffect(() => {
    loadSongs();
    const prefs = localDB.getSortPreferences('SongsScreen');
    if (prefs) {
      setSortBy(prefs.sortBy || 'dateAdded');
      setSortOrder(prefs.sortOrder || 'desc');
    }
  }, []);

  const loadSongs = () => {
    const lib = localDB.getSongsLibrary() || [];
    setSongs(lib);
    if (lib.length === 0) handleScan();
  };

  const handleScan = async () => {
    const newLib = await scanLibrary();
    setSongs(newLib);
  };

  const handleSortChange = (newSortBy) => {
    let newOrder = sortOrder;
    // Valores por defecto al cambiar de criterio
    if (newSortBy === 'dateAdded' || newSortBy === 'playCount') newOrder = 'desc';
    else newOrder = 'asc';
    
    setSortBy(newSortBy);
    setSortOrder(newOrder);
    localDB.saveSortPreferences('SongsScreen', { sortBy: newSortBy, sortOrder: newOrder });
  };

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    localDB.saveSortPreferences('SongsScreen', { sortBy, sortOrder: newOrder });
  };

  const filteredAndSortedSongs = useMemo(() => {
    let result = [...songs];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        (s.album && s.album.toLowerCase().includes(q))
      );
    }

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
        // Lógica original para 'dateAdded'
        comparison = (a.dateAdded || 0) - (b.dateAdded || 0);
        
        // Fallback: Si tienen la misma fecha exacta de modificación
        if (comparison === 0) {
          comparison = a.artist.localeCompare(b.artist);
          if (comparison === 0) comparison = (a.album || '').localeCompare(b.album || '');
          if (comparison === 0) comparison = a.title.localeCompare(b.title);
          
          // CRÍTICO: Como el sortOrder para "más recientes" es 'desc', el return final 
          // multiplicará el resultado por -1. Para que el empate se mantenga de la A a la Z,
          // debemos anular esa inversión aplicando el negativo previamente aquí.
          if (sortOrder === 'desc') {
            comparison = -comparison;
          }
        }
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [songs, searchQuery, sortBy, sortOrder]);

  const getSortLabel = () => {
    if (sortBy === 'nameAsc') return 'Nombre';
    if (sortBy === 'artistAsc') return 'Artista / Álbum';
    if (sortBy === 'playCount') return 'Más escuchadas';
    return 'Más recientes';
  };

  const sortOptions = [
    { label: 'Más recientes', value: 'dateAdded' },
    { label: 'Más escuchadas', value: 'playCount' },
    { label: 'Nombre', value: 'nameAsc' },
    { label: 'Artista / Álbum', value: 'artistAsc' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Canciones</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsButton}>
          <Settings size={24} color="#f8fafc" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar"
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

      {isScanning ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.scanText}>Escaneando: {progress}%</Text>
        </View>
      ) : songs.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Tu biblioteca está vacía.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={handleScan}>
            <Text style={styles.primaryButtonText}>Escanear ahora</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredAndSortedSongs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SongItem
              song={item}
              onPress={() => {
                playSong(item, filteredAndSortedSongs)
                navigation.navigate('Player');
              }}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 0 }}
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
  scanText: { color: '#94a3b8', marginTop: 16, fontSize: 16 },
  emptyText: { color: '#94a3b8', fontSize: 18, marginBottom: 20 },
  primaryButton: { backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  primaryButtonText: { color: '#f8fafc', fontSize: 16, fontWeight: 'bold' },
});