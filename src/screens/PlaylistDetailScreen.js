import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  Modal, Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Music, ArrowLeft, MoreVertical, ArrowDownAZ, ArrowUpAZ } from 'lucide-react-native';
import SortMenu from '../components/SortMenu';
import { localDB } from '../database/localDB';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { CustomAlertService } from '../components/CustomAlert';
import { useActiveTrack } from 'react-native-track-player';

export default function PlaylistDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { playlistId } = route.params;
  const { playSong } = useMusicPlayer();
  const activeTrack = useActiveTrack();
  const insets = useSafeAreaInsets();

  const [playlist, setPlaylist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [menuSong, setMenuSong] = useState(null);
  const [sortBy, setSortBy] = useState('dateAdded');
  const [sortOrder, setSortOrder] = useState('desc');
  const [menuVisible, setMenuVisible] = useState(false);

  const loadPlaylist = useCallback(() => {
    const playlists = localDB.getPlaylists();
    const pl = playlists.find(p => p.id === playlistId);
    if (!pl) { navigation.goBack(); return; }
    setPlaylist(pl);

    const library = localDB.getSongsLibrary();
    const plSongs = pl.songIds
      .map(id => library.find(s => s.id === id))
      .filter(Boolean);
    setSongs(plSongs);
  }, [playlistId]);

  useFocusEffect(useCallback(() => { 
    loadPlaylist(); 
    const prefs = localDB.getSortPreferences('PlaylistDetailScreen');
    if (prefs) {
      setSortBy(prefs.sortBy || 'dateAdded');
      setSortOrder(prefs.sortOrder || 'desc');
    }
  }, [loadPlaylist]));

  const handleSortChange = (newSortBy) => {
    let newOrder = sortOrder;
    if (newSortBy === 'dateAdded' || newSortBy === 'playCount') newOrder = 'desc';
    else newOrder = 'asc';
    
    setSortBy(newSortBy);
    setSortOrder(newOrder);
    localDB.saveSortPreferences('PlaylistDetailScreen', { sortBy: newSortBy, sortOrder: newOrder });
  };

  const toggleSortOrder = () => {
    const newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newOrder);
    localDB.saveSortPreferences('PlaylistDetailScreen', { sortBy, sortOrder: newOrder });
  };

  const getSortLabel = () => {
    if (sortBy === 'nameAsc') return 'Nombre';
    if (sortBy === 'artistAsc') return 'Artista / Álbum';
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
    { label: 'Artista / Álbum', value: 'artistAsc' },
  ];

  const handleRemoveSong = (song) => {
    setMenuSong(null);
    CustomAlertService.alert(
      'Quitar de la lista',
      `¿Quitar "${song.title}" de esta lista?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Quitar', style: 'destructive',
          onPress: () => {
            localDB.removeSongFromPlaylist(playlistId, song.id);
            loadPlaylist();
          },
        },
      ]
    );
  };

  const renderSong = ({ item }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => {
        playSong(item, sortedSongs);
        navigation.navigate('Player');
      }}
    >
      <View style={styles.songIcon}>
        {item.coverUrl ? (
          <Image source={{ uri: item.coverUrl }} style={styles.coverImage} />
        ) : (
          <Music size={20} color="#94a3b8" />
        )}
      </View>
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.songMeta} numberOfLines={1}>
          {item.artist}{item.album ? ` • ${item.album}` : ''}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => setMenuSong(item)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <MoreVertical size={20} color="#64748b" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color="#f8fafc" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>{playlist?.name ?? ''}</Text>
            <Text style={styles.songCount}>{songs.length} canciones</Text>
          </View>
          <TouchableOpacity 
            style={styles.sortButton} 
            onPress={toggleSortOrder}
            onLongPress={() => setMenuVisible(true)}
          >
            <Text style={styles.sortText} numberOfLines={1}>{getSortLabel()}</Text>
            {sortOrder === 'asc' ? (
              <ArrowUpAZ size={20} color="#f8fafc" style={{ marginLeft: 4 }} />
            ) : (
              <ArrowDownAZ size={20} color="#f8fafc" style={{ marginLeft: 4 }} />
            )}
          </TouchableOpacity>
        </View>

        <SortMenu
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          options={sortOptions}
          currentSortBy={sortBy}
          onSelect={handleSortChange}
          menuStyle={{ top: 100, left: undefined, right: 16 }}
        />

        <FlatList
          data={sortedSongs}
          keyExtractor={item => item.id}
          renderItem={renderSong}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Esta lista no tiene canciones todavía.</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: activeTrack ? 80 : 20 }}
        />

        {/* Menú contextual de canción */}
        <Modal visible={!!menuSong} transparent animationType="fade"
          onRequestClose={() => setMenuSong(null)}>
          <Pressable style={styles.modalOverlay} onPress={() => setMenuSong(null)}>
            <Pressable style={styles.menuBox} onPress={e => e.stopPropagation()}>
              <Text style={styles.menuTitle} numberOfLines={1}>{menuSong?.title}</Text>
              <TouchableOpacity style={styles.menuItem} onPress={() => handleRemoveSong(menuSong)}>
                <Text style={styles.menuItemDanger}>Quitar de la lista</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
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
  backBtn: { position: 'absolute', left: 16, zIndex: 1, padding: 4 },
  headerTitleContainer: { alignItems: 'center', marginHorizontal: 40 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#f8fafc', textAlign: 'center' },
  songCount: { fontSize: 12, color: '#94a3b8', marginTop: 2, textAlign: 'center' },
  sortButton: { position: 'absolute', right: 16, zIndex: 1, flexDirection: 'row', alignItems: 'center', maxWidth: 100 },
  sortText: { color: '#f8fafc', fontSize: 12, fontWeight: '500', flexShrink: 1 },
  songItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  songIcon: {
    width: 44, height: 44, borderRadius: 8, backgroundColor: '#1e293b',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginRight: 14,
  },
  coverImage: {
    width: '100%', height: '100%',
  },
  songInfo: { flex: 1 },
  songTitle: { fontSize: 15, fontWeight: '600', color: '#f8fafc' },
  songMeta: { fontSize: 13, color: '#64748b', marginTop: 2 },
  emptyContainer: { justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#64748b', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  menuBox: { backgroundColor: '#1e293b', borderRadius: 16, paddingVertical: 8, width: '80%' },
  menuTitle: { color: '#64748b', fontSize: 13, paddingHorizontal: 20, paddingVertical: 10 },
  menuItem: { paddingHorizontal: 20, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#334155' },
  menuItemDanger: { color: '#ef4444', fontSize: 15 },
});
