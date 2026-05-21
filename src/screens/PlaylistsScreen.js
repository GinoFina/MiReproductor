import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ListMusic, Settings, Search, Plus, MoreVertical, X, Check } from 'lucide-react-native';
import { localDB } from '../database/localDB';
import { CustomAlertService } from '../components/CustomAlert';

export default function PlaylistsScreen() {
  const navigation = useNavigation();
  const [playlists, setPlaylists] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal crear lista
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');

  // Menú contextual de playlist
  const [menuPlaylist, setMenuPlaylist] = useState(null); // playlist seleccionada
  const [showMenu, setShowMenu] = useState(false);

  // Modal renombrar
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameName, setRenameName] = useState('');

  const loadPlaylists = () => setPlaylists(localDB.getPlaylists());

  useFocusEffect(
    useCallback(() => {
      loadPlaylists();
    }, [])
  );

  const filtered = useMemo(() => {
    if (!searchQuery) return playlists;
    const q = searchQuery.toLowerCase();
    return playlists.filter(p => p.name.toLowerCase().includes(q));
  }, [playlists, searchQuery]);

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    localDB.createPlaylist(name);
    setNewName('');
    setShowCreateModal(false);
    loadPlaylists();
  };

  const openMenu = (playlist) => {
    setMenuPlaylist(playlist);
    setShowMenu(true);
  };

  const handleRename = () => {
    setShowMenu(false);
    setRenameName(menuPlaylist.name);
    setShowRenameModal(true);
  };

  const confirmRename = () => {
    const name = renameName.trim();
    if (!name || !menuPlaylist) return;
    localDB.renamePlaylist(menuPlaylist.id, name);
    setShowRenameModal(false);
    setMenuPlaylist(null);
    loadPlaylists();
  };

  const handleDelete = () => {
    setShowMenu(false);
    CustomAlertService.alert(
      'Eliminar lista',
      `¿Eliminar "${menuPlaylist.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: () => {
            localDB.deletePlaylist(menuPlaylist.id);
            setMenuPlaylist(null);
            loadPlaylists();
          },
        },
      ]
    );
  };

  const renderPlaylist = ({ item }) => (
    <TouchableOpacity
      style={styles.plItem}
      onPress={() => navigation.navigate('PlaylistDetail', { playlistId: item.id })}
    >
      <View style={styles.plIcon}>
        <ListMusic size={22} color="#94a3b8" />
      </View>
      <View style={styles.plInfo}>
        <Text style={styles.plName}>{item.name}</Text>
        <Text style={styles.plCount}>{item.songIds.length} canciones</Text>
      </View>
      <TouchableOpacity onPress={() => openMenu(item)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <MoreVertical size={20} color="#64748b" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Listas</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
          <Settings size={24} color="#f8fafc" />
        </TouchableOpacity>
      </View>

      {/* Búsqueda */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar listas de reproducción"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Botón crear */}
      <TouchableOpacity style={styles.createBtn} onPress={() => { setNewName(''); setShowCreateModal(true); }}>
        <Plus size={18} color="#f8fafc" />
        <Text style={styles.createBtnText}>Crear nueva lista de reproducción</Text>
      </TouchableOpacity>

      {/* Lista */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderPlaylist}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay listas creadas todavía.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* Modal Crear */}
      <Modal visible={showCreateModal} transparent animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowCreateModal(false)}>
          <Pressable style={styles.modalBox} onPress={e => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Nueva lista</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Nombre de la lista..."
              placeholderTextColor="#64748b"
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowCreateModal(false)}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={handleCreate}>
                <Text style={styles.modalConfirmText}>Crear</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal Renombrar */}
      <Modal visible={showRenameModal} transparent animationType="fade"
        onRequestClose={() => setShowRenameModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowRenameModal(false)}>
          <Pressable style={styles.modalBox} onPress={e => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Renombrar lista</Text>
            <TextInput
              style={styles.modalInput}
              placeholderTextColor="#64748b"
              value={renameName}
              onChangeText={setRenameName}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowRenameModal(false)}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirm} onPress={confirmRename}>
                <Text style={styles.modalConfirmText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Menú contextual */}
      <Modal visible={showMenu} transparent animationType="fade"
        onRequestClose={() => setShowMenu(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowMenu(false)}>
          <Pressable style={styles.menuBox} onPress={e => e.stopPropagation()}>
            <Text style={styles.menuTitle} numberOfLines={1}>{menuPlaylist?.name}</Text>
            <TouchableOpacity style={styles.menuItem} onPress={handleRename}>
              <Text style={styles.menuItemText}>Renombrar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.menuItem, styles.menuItemDanger]} onPress={handleDelete}>
              <Text style={styles.menuItemDangerText}>Eliminar lista</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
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
  settingsBtn: { padding: 8 },
  searchContainer: { paddingHorizontal: 20, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b',
    borderRadius: 24, paddingHorizontal: 16, height: 48,
    borderWidth: 1, borderColor: '#334155',
  },
  searchInput: { flex: 1, color: '#f8fafc', marginLeft: 12, fontSize: 16 },
  createBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, marginBottom: 20, paddingVertical: 14,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#334155',
  },
  createBtnText: { color: '#f8fafc', fontSize: 15, fontWeight: '600', marginLeft: 8 },
  plItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  plIcon: {
    width: 48, height: 48, borderRadius: 10, backgroundColor: '#1e293b',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  plInfo: { flex: 1 },
  plName: { fontSize: 15, fontWeight: '600', color: '#f8fafc' },
  plCount: { fontSize: 13, color: '#64748b', marginTop: 2 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#64748b', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalBox: {
    backgroundColor: '#1e293b', borderRadius: 16,
    padding: 24, width: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#f8fafc', marginBottom: 16 },
  modalInput: {
    backgroundColor: '#0f172a', borderRadius: 10, paddingHorizontal: 14,
    height: 48, color: '#f8fafc', fontSize: 15, borderWidth: 1, borderColor: '#334155', marginBottom: 20,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalCancel: { paddingVertical: 10, paddingHorizontal: 16 },
  modalCancelText: { color: '#94a3b8', fontSize: 15 },
  modalConfirm: { backgroundColor: '#6366f1', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  modalConfirmText: { color: '#f8fafc', fontSize: 15, fontWeight: 'bold' },
  menuBox: {
    backgroundColor: '#1e293b', borderRadius: 16,
    paddingVertical: 8, width: '80%',
  },
  menuTitle: { color: '#64748b', fontSize: 13, paddingHorizontal: 20, paddingVertical: 10 },
  menuItem: { paddingHorizontal: 20, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#334155' },
  menuItemText: { color: '#f8fafc', fontSize: 15 },
  menuItemDanger: {},
  menuItemDangerText: { color: '#ef4444', fontSize: 15 },
});
