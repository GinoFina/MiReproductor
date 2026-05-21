import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { CustomAlertService } from '../components/CustomAlert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { localDB } from '../database/localDB';
import { useAudioScanner } from '../hooks/useAudioScanner';
import { FolderSync, ArrowLeft, RefreshCw, Music2, Disc3, Clock, TrendingUp, Users } from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export default function SettingsScreen({ navigation }) {
  const { scanLibrary, isScanning, progress } = useAudioScanner();

  const [stats, setStats] = React.useState({ total: 0, albums: 0, artists: 0, durationLabel: '0 min', top3: [] });

  useFocusEffect(
    React.useCallback(() => {
      const songs = localDB.getSongsLibrary();
      const total = songs.length;

      const albums = new Set(songs.map(s => s.album).filter(Boolean)).size;
      const artists = new Set(songs.map(s => s.artist).filter(Boolean)).size;

      const totalSeconds = songs.reduce((acc, s) => acc + (s.duration || 0), 0);
      const totalHours = Math.floor(totalSeconds / 3600);
      const totalMins = Math.floor((totalSeconds % 3600) / 60);
      const durationLabel = totalHours > 0
        ? `${totalHours}h ${totalMins}m`
        : `${totalMins} min`;

      const counts = localDB.getPlayCounts();
      const top3 = [...songs]
        .filter(s => (counts[s.id] || 0) > 0)
        .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))
        .slice(0, 3)
        .map(s => ({ ...s, plays: counts[s.id] || 0 }));

      setStats({ total, albums, artists, durationLabel, top3 });
    }, [])
  );

  const handleScan = async () => {
    await scanLibrary();
    CustomAlertService.alert('Escaneo Completo', 'Tu biblioteca ha sido actualizada exitosamente.');
  };

  const handleChangeFolders = () => {
    CustomAlertService.alert(
      'Cambiar Carpetas',
      '¿Estás seguro de que quieres cambiar las carpetas? Esto borrará tu biblioteca actual hasta que vuelvas a escanear.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          style: 'destructive',
          onPress: () => {
            localDB.saveMusicRootUri('');
            localDB.saveCoversRootUri('');
            localDB.saveSongsLibrary([]);
            navigation.replace('InitialSetup');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#f8fafc" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configuración</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Stats cards */}
        <Text style={styles.sectionLabel}>Tu biblioteca</Text>
        <View style={styles.cardsRow}>
          <View style={styles.card}>
            <Music2 size={22} color="#6366f1" />
            <Text style={styles.cardValue}>{stats.total}</Text>
            <Text style={styles.cardLabel}>Canciones</Text>
          </View>
          <View style={styles.card}>
            <Disc3 size={22} color="#6366f1" />
            <Text style={styles.cardValue}>{stats.albums}</Text>
            <Text style={styles.cardLabel}>Álbumes</Text>
          </View>
          <View style={styles.card}>
            <Users size={22} color="#6366f1" />
            <Text style={styles.cardValue}>{stats.artists}</Text>
            <Text style={styles.cardLabel}>Artistas</Text>
          </View>
        </View>

        <View style={[styles.card, styles.cardWide]}>
          <Clock size={22} color="#6366f1" />
          <Text style={styles.cardValue}>{stats.durationLabel}</Text>
          <Text style={styles.cardLabel}>de música</Text>
        </View>

        {stats.top3.length > 0 && (
          <View style={styles.top3Card}>
            <View style={styles.top3Header}>
              <TrendingUp size={20} color="#6366f1" />
              <Text style={styles.top3Title}>Más escuchadas</Text>
            </View>
            {stats.top3.map((s, i) => (
              <View key={s.id} style={styles.top3Row}>
                <Text style={styles.top3Rank}>{i + 1}</Text>
                <View style={styles.top3Info}>
                  <Text style={styles.top3SongTitle} numberOfLines={1}>{s.title}</Text>
                  <Text style={styles.top3Artist} numberOfLines={1}>{s.artist}</Text>
                </View>
                <Text style={styles.top3Plays}>{s.plays}x</Text>
              </View>
            ))}
          </View>
        )}

        {/* Opciones */}
        <Text style={styles.sectionLabel}>Biblioteca</Text>
        <View style={styles.content}>
          <TouchableOpacity style={styles.optionItem} onPress={handleScan} disabled={isScanning}>
            <RefreshCw size={24} color={isScanning ? '#94a3b8' : '#6366f1'} />
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Escanear Biblioteca</Text>
              <Text style={styles.optionDescription}>
                {isScanning ? `Escaneando... ${progress}%` : 'Busca nuevas canciones en tus carpetas.'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.optionItem} onPress={handleChangeFolders} disabled={isScanning}>
            <FolderSync size={24} color={isScanning ? '#94a3b8' : '#ef4444'} />
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Cambiar Carpetas</Text>
              <Text style={styles.optionDescription}>Elige una nueva carpeta de música o portadas.</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: '#1e293b',
  },
  backButton: { marginRight: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#f8fafc' },
  scrollContent: { padding: 20, gap: 12, paddingBottom: 40 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginTop: 8, marginBottom: 4 },
  cardsRow: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1, backgroundColor: '#1e293b', borderRadius: 14, padding: 16,
    alignItems: 'center', gap: 6,
  },
  cardWide: {
    flex: 0, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, gap: 12,
  },
  cardValue: { fontSize: 26, fontWeight: 'bold', color: '#f8fafc' },
  cardValueSmall: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginTop: 2 },
  cardLabel: { fontSize: 12, color: '#94a3b8', textAlign: 'center' },
  top3Card: {
    backgroundColor: '#1e293b', borderRadius: 14, padding: 16, gap: 4,
  },
  top3Header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  top3Title: { fontSize: 15, fontWeight: 'bold', color: '#f8fafc' },
  top3Row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#334155' },
  top3Rank: { width: 24, fontSize: 14, fontWeight: 'bold', color: '#6366f1' },
  top3Info: { flex: 1 },
  top3SongTitle: { fontSize: 14, fontWeight: '500', color: '#f8fafc' },
  top3Artist: { fontSize: 12, color: '#64748b' },
  top3Plays: { fontSize: 13, color: '#94a3b8', fontWeight: '600' },
  content: { gap: 12 },
  optionItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1e293b', padding: 16, borderRadius: 12,
  },
  optionTextContainer: { marginLeft: 16, flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc', marginBottom: 4 },
  optionDescription: { fontSize: 14, color: '#94a3b8' },
});
