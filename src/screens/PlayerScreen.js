import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  Modal, TextInput, FlatList, Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import TrackPlayer, { useProgress, RepeatMode } from 'react-native-track-player';
import * as NavigationBar from 'expo-navigation-bar';
import { Slider } from '@miblanchard/react-native-slider';
import {
  Play, Pause, SkipForward, SkipBack, ChevronDown, Repeat,
  Repeat1, Shuffle, List, ListPlus, ListMusic, Plus, X, Check,
} from 'lucide-react-native';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { localDB } from '../database/localDB';
import { CustomAlertService } from '../components/CustomAlert';

const MODES = ['off', 'loop1', 'shuffle'];

const ProgressBar = () => {
  const { position, duration } = useProgress();
  const isSeeking = React.useRef(false);
  const [sliderValue, setSliderValue] = useState(0);

  useEffect(() => {
    if (!isSeeking.current) {
      setSliderValue(position);
    }
  }, [position]);

  const handleSlidingComplete = async (value) => {
    await TrackPlayer.seekTo(value);
    isSeeking.current = false;
  };

  const fmt = (s) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <View style={styles.progressContainer}>
      <Slider
        containerStyle={styles.slider}
        value={sliderValue}
        minimumValue={0}
        maximumValue={duration > 0 ? duration : 1}
        thumbTintColor="#ffffff"
        minimumTrackTintColor="#ffffff"
        maximumTrackTintColor="#334155"
        onSlidingStart={() => {
          isSeeking.current = true;
        }}
        onValueChange={(val) => {
          // val is an array in @miblanchard/react-native-slider
          setSliderValue(Array.isArray(val) ? val[0] : val);
        }}
        onSlidingComplete={(val) => {
          handleSlidingComplete(Array.isArray(val) ? val[0] : val);
        }}
        trackStyle={{ height: 4, borderRadius: 2 }}
        thumbStyle={{ height: 16, width: 16, borderRadius: 8, backgroundColor: '#ffffff' }}
      />
      <View style={styles.timeContainer} pointerEvents="none">
        <Text style={styles.timeText}>{fmt(sliderValue)}</Text>
        <Text style={styles.timeText}>{fmt(duration)}</Text>
      </View>
    </View>
  );
};

export default function PlayerScreen({ navigation }) {
  const { isPlaying, activeTrack, togglePlayback, skipToNext, skipToPrevious, toggleShuffleQueue } = useMusicPlayer();
  const insets = useSafeAreaInsets();
  const [playMode, setPlayMode] = useState(() => localDB.getPlayMode());
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [showNewInput, setShowNewInput] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    const setNavColor = async () => {
      try {
        await NavigationBar.setBackgroundColorAsync('#334155');
      } catch (e) { }
    };
    setNavColor();
  }, []);

  useEffect(() => {
    const syncNativeMode = async () => {
      const savedMode = localDB.getPlayMode();
      if (savedMode === 'loop1') {
        await TrackPlayer.setRepeatMode(RepeatMode.Track);
      } else {
        await TrackPlayer.setRepeatMode(RepeatMode.Queue);
      }
    };
    syncNativeMode();
  }, []);

  const cyclePlayMode = async () => {
    const next = MODES[(MODES.indexOf(playMode) + 1) % MODES.length];

    if (next === 'off') {
      await TrackPlayer.setRepeatMode(RepeatMode.Queue);
      // Si venía de shuffle, restauramos el orden original intacto
      if (playMode === 'shuffle') await toggleShuffleQueue(false);

    } else if (next === 'loop1') {
      await TrackPlayer.setRepeatMode(RepeatMode.Track);

    } else if (next === 'shuffle') {
      await TrackPlayer.setRepeatMode(RepeatMode.Queue);
      // Físicamente mezclamos la cola
      await toggleShuffleQueue(true);
    }

    setPlayMode(next);
    localDB.savePlayMode(next);
  };

  const openModal = () => {
    setPlaylists(localDB.getPlaylists());
    setShowNewInput(false);
    setNewName('');
    setShowPlaylistModal(true);
  };

  const addToPlaylist = (pl) => {
    if (!activeTrack) return;
    localDB.addSongToPlaylist(pl.id, activeTrack.id);
    setShowPlaylistModal(false);
    CustomAlertService.alert('Listo', `Agregada a "${pl.name}"`);
  };

  const createAndAdd = () => {
    const name = newName.trim();
    if (!name) return;
    const pl = localDB.createPlaylist(name);
    if (activeTrack) localDB.addSongToPlaylist(pl.id, activeTrack.id);
    setShowPlaylistModal(false);
    CustomAlertService.alert('Listo', `Lista "${name}" creada.`);
  };

  const ModeIcon = () => {
    if (playMode === 'loop1') return <Repeat1 size={22} color="#f8fafc" />;
    if (playMode === 'shuffle') return <Shuffle size={22} color="#f8fafc" />;
    return <Repeat size={22} color="#f8fafc" />;
  };

  if (!activeTrack) {
    return (
      <View style={styles.wrapper}>
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
              <ChevronDown size={32} color="#f8fafc" />
            </TouchableOpacity>
          </View>
          <View style={styles.center}>
            <Text style={styles.noTrackText}>No hay ninguna canción reproduciéndose</Text>
          </View>
        </SafeAreaView>
        <View style={{ height: insets.bottom, backgroundColor: '#1e293b' }} />
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <ChevronDown size={32} color="#f8fafc" />
          </TouchableOpacity>
        </View>

        <View style={styles.artworkContainer}>
          {activeTrack.artwork ? (
            <Image source={{ uri: activeTrack.artwork }} style={styles.artwork} />
          ) : (
            <View style={[styles.artwork, styles.artworkPlaceholder]}>
              <Text style={styles.artworkPlaceholderText}>{activeTrack.title?.[0]}</Text>
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.title} numberOfLines={2}>{activeTrack.title}</Text>
          <Text style={styles.artistAlbum} numberOfLines={1}>
            {activeTrack.artist}{activeTrack.album ? ` • ${activeTrack.album}` : ''}
          </Text>
        </View>

        <ProgressBar />

        <View style={styles.controlsContainer}>
          <TouchableOpacity style={styles.secondaryControl} onPress={cyclePlayMode}>
            <ModeIcon />
          </TouchableOpacity>
          <TouchableOpacity onPress={skipToPrevious} style={styles.skipControl}>
            <SkipBack size={36} color="rgba(148, 163, 184, 0.2)" fill="rgba(148, 163, 184, 0.2)" />
          </TouchableOpacity>
          <TouchableOpacity onPress={togglePlayback} style={styles.playPauseControl}>
            {isPlaying
              ? <Pause size={40} color="#f8fafc" fill="#f8fafc" />
              : <Play size={40} color="#f8fafc" fill="#f8fafc" style={{ marginLeft: 6 }} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={skipToNext} style={styles.skipControl}>
            <SkipForward size={36} color="rgba(148, 163, 184, 0.2)" fill="rgba(148, 163, 184, 0.2)" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryControl} onPress={openModal}>
            <ListPlus size={22} color="#f8fafc" />
          </TouchableOpacity>
        </View>

        {/* Modal playlists */}
        <Modal visible={showPlaylistModal} transparent animationType="slide"
          onRequestClose={() => setShowPlaylistModal(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setShowPlaylistModal(false)}>
            <Pressable style={styles.modalSheet} onPress={e => e.stopPropagation()}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Agregar a lista</Text>
                <TouchableOpacity onPress={() => setShowPlaylistModal(false)}>
                  <X size={22} color="#94a3b8" />
                </TouchableOpacity>
              </View>

              {showNewInput ? (
                <View style={styles.newRow}>
                  <TextInput style={styles.newInput} placeholder="Nombre de la lista..."
                    placeholderTextColor="#64748b" value={newName}
                    onChangeText={setNewName} autoFocus />
                  <TouchableOpacity onPress={createAndAdd} style={styles.confirmBtn}>
                    <Check size={20} color="#94a3b8" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setShowNewInput(false)} style={styles.cancelBtn}>
                    <X size={20} color="#94a3b8" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.createRow} onPress={() => setShowNewInput(true)}>
                  <Plus size={20} color="#6366f1" />
                  <Text style={styles.createText}>Crear nueva lista</Text>
                </TouchableOpacity>
              )}

              <FlatList data={playlists} keyExtractor={i => i.id} style={{ marginTop: 4 }}
                ListEmptyComponent={<Text style={styles.emptyText}>No tenés listas creadas.</Text>}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.plRow} onPress={() => addToPlaylist(item)}>
                    <ListMusic size={20} color="#94a3b8" style={{ marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.plName}>{item.name}</Text>
                      <Text style={styles.plCount}>{item.songIds.length} canciones</Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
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
  container: { flex: 1, backgroundColor: '#0f172a', paddingHorizontal: 24 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 25, marginBottom: 50 },
  headerBtn: { padding: 2 },
  artworkContainer: {
    alignItems: 'center', marginBottom: 35, marginTop: 0
  },
  artwork: { width: 300, height: 300, borderRadius: 20 },
  artworkPlaceholder: { backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
  artworkPlaceholderText: { fontSize: 80, color: '#6366f1', fontWeight: 'bold' },
  infoContainer: { marginBottom: 25 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#f8fafc', marginBottom: 6 },
  artistAlbum: { fontSize: 16, color: '#94a3b8' },
  progressContainer: { marginBottom: 30 },
  slider: { width: '100%', height: 40 },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 0, marginTop: -4 },
  timeText: { color: '#64748b', fontSize: 12 },
  controlsContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  playPauseControl: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(148, 163, 184, 0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  skipControl: { padding: 12 },
  secondaryControl: { padding: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  noTrackText: { color: '#94a3b8', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#1e293b', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 20, paddingBottom: 40, paddingHorizontal: 20, maxHeight: '70%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#f8fafc' },
  createRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#334155', marginBottom: 8 },
  createText: { color: '#6366f1', fontSize: 15, fontWeight: '600', marginLeft: 12 },
  newRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  newInput: {
    flex: 1, backgroundColor: '#0f172a', borderRadius: 10, paddingHorizontal: 14,
    height: 44, color: '#f8fafc', fontSize: 15, borderWidth: 1, borderColor: '#334155',
  },
  confirmBtn: { backgroundColor: '#6366f1', padding: 10, borderRadius: 10, marginLeft: 8 },
  cancelBtn: { padding: 10, marginLeft: 4 },
  plRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  plName: { color: '#f8fafc', fontSize: 15, fontWeight: '500' },
  plCount: { color: '#64748b', fontSize: 12, marginTop: 2 },
  emptyText: { color: '#64748b', fontSize: 14, textAlign: 'center', paddingVertical: 20 },
});