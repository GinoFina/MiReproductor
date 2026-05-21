import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { localDB } from './src/database/localDB';
import { View, ActivityIndicator } from 'react-native';
import CustomAlert from './src/components/CustomAlert';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [hasInitialSetup, setHasInitialSetup] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Verificar si ya tenemos las rutas configuradas
        const musicUri = localDB.getMusicRootUri();
        const coversUri = localDB.getCoversRootUri();
        
        if (musicUri && coversUri) {
          setHasInitialSetup(true);
        }
      } catch (e) {
        console.warn(e);
      } finally {
        setIsReady(true);
      }
    }

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppNavigator hasInitialSetup={hasInitialSetup} />
      <CustomAlert />
    </SafeAreaProvider>
  );
}
