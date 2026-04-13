import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';

type Coordinate = {
  latitude: number;
  longitude: number;
};

export default function App() {
  const [location, setLocation] = useState<Coordinate | null>(null);
  const [track, setTrack] = useState<Coordinate[]>([]);
  const [running, setRunning] = useState(false);
  const [distance, setDistance] = useState(0);
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    })();
  }, []);

  const haversine = (a: Coordinate, b: Coordinate): number => {
    const R = 6371000;
    const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
    const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
    const lat1 = (a.latitude * Math.PI) / 180;
    const lat2 = (b.latitude * Math.PI) / 180;
    const x =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };

  const startRun = async () => {
    setTrack([]);
    setDistance(0);
    setRunning(true);

    watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (loc) => {
          if (loc.coords.accuracy && loc.coords.accuracy > 20) return;

          const coord: Coordinate = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };

          setTrack((prev) => {
            if (prev.length > 0) {
              const d = haversine(prev[prev.length - 1], coord);
              if (d < 8) return prev;
              setDistance((dd) => dd + d);
            }
            setLocation(coord);
            mapRef.current?.animateToRegion({
              ...coord,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            });
            return [...prev, coord];
          });
        }
    );
  };

  const stopRun = () => {
    watchRef.current?.remove();
    setRunning(false);
  };

  if (!location) {
    return (
        <SafeAreaProvider>
          <SafeAreaView style={styles.centered}>
            <Text>Получаем GPS...</Text>
          </SafeAreaView>
        </SafeAreaProvider>
    );
  }

  return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <MapView
              ref={mapRef}
              style={styles.map}
              mapType="standard"
              initialRegion={{
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
          >
            <Marker coordinate={location} title="Я здесь" />
            {track.length > 1 && (
                <Polyline
                    coordinates={track}
                    strokeColor="#e74c3c"
                    strokeWidth={4}
                />
            )}
          </MapView>

          <View style={styles.panel}>
            <View>
              <Text style={styles.label}>Дистанция</Text>
              <Text style={styles.distance}>{(distance / 1000).toFixed(2)} км</Text>
            </View>
            <TouchableOpacity
                style={[styles.button, running ? styles.stop : styles.start]}
                onPress={running ? stopRun : startRun}
            >
              <Text style={styles.buttonText}>{running ? '⏹ Стоп' : '▶ Старт'}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  panel: {
    height: 100,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 8,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  distance: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#222',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 30,
    elevation: 3,
  },
  start: { backgroundColor: '#2ecc71' },
  stop: { backgroundColor: '#e74c3c' },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});