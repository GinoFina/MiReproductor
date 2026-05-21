import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, DarkTheme, useNavigation } from '@react-navigation/native';
import { Music, Users, Disc3, ListMusic } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';

// Screens
import InitialSetupScreen from '../screens/InitialSetupScreen';
import SongsScreen from '../screens/SongsScreen';
import ArtistsScreen from '../screens/ArtistsScreen';
import AlbumsScreen from '../screens/AlbumsScreen';
import PlaylistsScreen from '../screens/PlaylistsScreen';
import PlaylistDetailScreen from '../screens/PlaylistDetailScreen';
import ArtistDetailScreen from '../screens/ArtistDetailScreen';
import AlbumDetailScreen from '../screens/AlbumDetailScreen';
import PlayerScreen from '../screens/PlayerScreen';
import SettingsScreen from '../screens/SettingsScreen';
import PlayerBottomBar from '../components/PlayerBottomBar';
import { useMusicPlayer } from '../hooks/useMusicPlayer';

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();

const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0f172a',
    card: '#1e293b',
    text: '#f8fafc',
    border: '#334155',
    primary: '#6366f1', // Indigo
  },
};

function MainTabs() {
  const { activeTrack, isPlaying, togglePlayback, skipToNext } = useMusicPlayer();
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = 60 + insets.bottom;

  const navigation = useNavigation();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        tabBarPosition="bottom"
        screenOptions={{
          tabBarStyle: {
            backgroundColor: '#1e293b',
            height: TAB_BAR_HEIGHT,
            paddingBottom: insets.bottom || 8,
            elevation: 0,
            shadowOpacity: 0,
            borderTopWidth: 1,
            borderTopColor: '#334155',
          },
          tabBarActiveTintColor: '#6366f1',
          tabBarInactiveTintColor: '#94a3b8',
          tabBarIndicatorStyle: {
            backgroundColor: '#6366f1',
            height: 3,
            position: 'absolute',
            top: 0,
          },
          tabBarShowIcon: true,
          tabBarLabelStyle: {
            fontSize: 10,
            textTransform: 'none',
            marginTop: 4,
          },
          tabBarIconStyle: {
            width: 24,
            height: 24,
            alignItems: 'center',
            justifyContent: 'center',
          },
        }}
      >
        <Tab.Screen 
          name="Songs" 
          component={SongsScreen} 
          options={{
            tabBarLabel: 'Canciones',
            tabBarIcon: ({ color }) => <Music color={color} size={22} />,
          }}
        />
        <Tab.Screen 
          name="Artists" 
          component={ArtistsScreen} 
          options={{
            tabBarLabel: 'Artistas',
            tabBarIcon: ({ color }) => <Users color={color} size={22} />,
          }}
        />
        <Tab.Screen 
          name="Albums" 
          component={AlbumsScreen} 
          options={{
            tabBarLabel: 'Álbumes',
            tabBarIcon: ({ color }) => <Disc3 color={color} size={22} />,
          }}
        />
        <Tab.Screen 
          name="Playlists" 
          component={PlaylistsScreen} 
          options={{
            tabBarLabel: 'Listas',
            tabBarIcon: ({ color }) => <ListMusic color={color} size={22} />,
          }}
        />
      </Tab.Navigator>
      
      {activeTrack && (
        <View style={{ position: 'absolute', bottom: TAB_BAR_HEIGHT, left: 0, right: 0 }}>
          <PlayerBottomBar 
            currentSong={activeTrack}
            isPlaying={isPlaying}
            onPlayPause={togglePlayback}
            onNext={skipToNext}
            onPress={() => navigation.navigate('Player')}
          />
        </View>
      )}
    </View>
  );
}

export default function AppNavigator({ hasInitialSetup }) {
  return (
    <NavigationContainer theme={CustomDarkTheme}>
      <Stack.Navigator
        initialRouteName={hasInitialSetup ? 'MainTabs' : 'InitialSetup'}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="InitialSetup" component={InitialSetupScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
        <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
        <Stack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
