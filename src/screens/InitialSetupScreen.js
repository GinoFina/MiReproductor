import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StorageAccessFramework } from 'expo-file-system/legacy';
import { localDB } from '../database/localDB';
import { CustomAlertService } from '../components/CustomAlert';
import { FolderHeart, Image as ImageIcon, CheckCircle2 } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InitialSetupScreen({ navigation }) {
  const [musicUri, setMusicUri] = useState(null);
  const [coversUri, setCoversUri] = useState(null);

  useEffect(() => {
    // Verificar si ya tenemos rutas guardadas al cargar el componente
    const savedMusicUri = localDB.getMusicRootUri();
    const savedCoversUri = localDB.getCoversRootUri();

    if (savedMusicUri) setMusicUri(savedMusicUri);
    if (savedCoversUri) setCoversUri(savedCoversUri);

    // Si ambas están configuradas, podríamos redirigir directamente,
    // pero aquí permitiremos que el usuario vea qué seleccionó o continúe.
  }, []);

  const selectDirectory = async (type) => {
    try {
      const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();

      if (permissions.granted) {
        const uri = permissions.directoryUri;
        if (type === 'music') {
          setMusicUri(uri);
          localDB.saveMusicRootUri(uri);
        } else {
          setCoversUri(uri);
          localDB.saveCoversRootUri(uri);
        }
      } else {
        CustomAlertService.alert('Permiso denegado', 'Se necesita acceso a la carpeta para continuar.');
      }
    } catch (error) {
      console.error('Error selecting directory:', error);
      CustomAlertService.alert('Error', 'Hubo un problema al seleccionar la carpeta.');
    }
  };

  const handleContinue = () => {
    if (!musicUri) {
      CustomAlertService.alert('Falta la carpeta de música', 'Por favor selecciona la carpeta donde guardas tus canciones.');
      return;
    }
    // La carpeta de portadas puede ser opcional o no, pero para esta app la requeriremos.
    if (!coversUri) {
      CustomAlertService.alert('Falta la carpeta de portadas', 'Por favor selecciona la carpeta de portadas.');
      return;
    }

    // Navegar a la pantalla principal (Tabs)
    navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Configuración Inicial</Text>
        <Text style={styles.subtitle}>
          Selecciona las carpetas base para que podamos escanear tu biblioteca musical.
        </Text>
      </View>

      <View style={styles.cardsContainer}>
        <TouchableOpacity
          style={[styles.card, musicUri ? styles.cardSuccess : null]}
          onPress={() => selectDirectory('music')}
        >
          <FolderHeart size={32} color={musicUri ? '#10b981' : '#6366f1'} />
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>Carpeta de Música</Text>
            <Text style={styles.cardStatus} numberOfLines={1}>
              {musicUri ? 'Configurado' : 'Toca para seleccionar'}
            </Text>
          </View>
          {musicUri && <CheckCircle2 size={24} color="#10b981" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, coversUri ? styles.cardSuccess : null]}
          onPress={() => selectDirectory('covers')}
        >
          <ImageIcon size={32} color={coversUri ? '#10b981' : '#6366f1'} />
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>Carpeta de Portadas</Text>
            <Text style={styles.cardStatus} numberOfLines={1}>
              {coversUri ? 'Configurado' : 'Toca para seleccionar'}
            </Text>
          </View>
          {coversUri && <CheckCircle2 size={24} color="#10b981" />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.continueButton, (!musicUri || !coversUri) ? styles.continueButtonDisabled : null]}
        onPress={handleContinue}
        disabled={!musicUri || !coversUri}
      >
        <Text style={styles.continueButtonText}>Continuar</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 24,
  },
  headerContainer: {
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    lineHeight: 24,
  },
  cardsContainer: {
    flex: 1,
    gap: 16,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardSuccess: {
    borderColor: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  cardTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 4,
  },
  cardStatus: {
    fontSize: 14,
    color: '#94a3b8',
  },
  continueButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  continueButtonDisabled: {
    backgroundColor: '#334155',
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
