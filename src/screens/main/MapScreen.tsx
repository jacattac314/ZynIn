import React, { useRef, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { CheckIn } from '../../types';
import { CheckInCard } from '../../components/CheckInCard';
import { useCheckIns } from '../../hooks/useCheckIns';
import { useLocation } from '../../hooks/useLocation';
import { checkInToCoordinates } from '../../utils/privacy';

const { height } = Dimensions.get('window');

const DEFAULT_REGION = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const { friendCheckIns } = useCheckIns();
  const { coordinates } = useLocation();
  const [selectedCheckIn, setSelectedCheckIn] = useState<CheckIn | null>(null);

  // Filter check-ins that have a location
  const checkInsWithLocation = friendCheckIns.filter(
    (c) => checkInToCoordinates(c) !== null
  );

  const handleMarkerPress = useCallback((checkIn: CheckIn) => {
    setSelectedCheckIn(checkIn);
    const coords = checkInToCoordinates(checkIn);
    if (coords && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        400
      );
    }
  }, []);

  const handleCenterOnMe = useCallback(() => {
    if (coordinates && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        400
      );
    }
  }, [coordinates]);

  const initialRegion = coordinates
    ? {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      }
    : DEFAULT_REGION;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Friend Map</Text>
        <Text style={styles.subtitle}>
          {checkInsWithLocation.length} friend
          {checkInsWithLocation.length !== 1 ? 's' : ''} on the map
        </Text>
      </View>

      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={initialRegion}
          showsUserLocation={coordinates !== null}
          showsMyLocationButton={false}
          onPress={() => setSelectedCheckIn(null)}
        >
          {checkInsWithLocation.map((checkIn) => {
            const coords = checkInToCoordinates(checkIn);
            if (!coords) return null;
            return (
              <Marker
                key={checkIn.id}
                coordinate={coords}
                onPress={() => handleMarkerPress(checkIn)}
              >
                <View
                  style={[
                    styles.markerContainer,
                    {
                      borderColor: checkIn.zenType?.color ?? Colors.primary,
                    },
                  ]}
                >
                  <Text style={styles.markerEmoji}>
                    {checkIn.zenType?.emoji ?? '🧘'}
                  </Text>
                </View>
              </Marker>
            );
          })}
        </MapView>

        {/* Center on me button */}
        {coordinates && (
          <TouchableOpacity
            style={styles.myLocationBtn}
            onPress={handleCenterOnMe}
            accessibilityLabel="Center map on my location"
          >
            <Text style={styles.myLocationIcon}>📍</Text>
          </TouchableOpacity>
        )}

        {/* Check-in detail card */}
        {selectedCheckIn && (
          <View style={styles.detailCard}>
            <CheckInCard checkIn={selectedCheckIn} onPress={() => {}} />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setSelectedCheckIn(null)}
            >
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Empty state overlay */}
        {checkInsWithLocation.length === 0 && (
          <View style={styles.emptyOverlay}>
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🗺️</Text>
              <Text style={styles.emptyTitle}>No friends on the map</Text>
              <Text style={styles.emptySubtext}>
                Friends who share their location with their ZenIns will appear here.
              </Text>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  markerEmoji: {
    fontSize: 22,
  },
  myLocationBtn: {
    position: 'absolute',
    bottom: 120,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  myLocationIcon: {
    fontSize: 22,
  },
  detailCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  emptyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    maxWidth: 280,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
