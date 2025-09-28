import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { userService } from '../services/userService';

const { width, height } = Dimensions.get('window');

export default function MapScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Konum İzni', 'Konum izni verilmedi. Harita özelliği kullanılamayacak.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      const userLocation = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      };
      
      setLocation(userLocation);
      loadNearbyUsers(userLocation);
    } catch (error) {
      console.error('Konum alınamadı:', error);
      Alert.alert('Hata', 'Konum alınamadı');
      setIsLoading(false);
    }
  };

  const loadNearbyUsers = async (userLocation) => {
    try {
      const result = await userService.getNearbyUsers(
        userLocation.latitude,
        userLocation.longitude,
        30, // 30km radius
        null, // eliteLevel filter
        1, // page
        100 // pageSize - harita için daha fazla kullanıcı
      );

      if (result.success) {
        const users = result.data.users || result.data || [];
        // Sadece konum bilgisi olan kullanıcıları filtrele
        const usersWithLocation = users.filter(user => 
          user.latitude && user.longitude && 
          user.latitude !== 0 && user.longitude !== 0
        );
        setNearbyUsers(usersWithLocation);
      } else {
        Alert.alert('Hata', result.error);
      }
    } catch (error) {
      Alert.alert('Hata', 'Yakındaki kullanıcılar yüklenemedi');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserMarkerPress = (user) => {
    setSelectedUser(user);
  };

  const handleUserCardPress = (user) => {
    navigation.navigate('UserProfile', { userId: user.id, user });
  };

  const getMarkerColor = (eliteLevel) => {
    switch (eliteLevel) {
      case 0: return '#6b7280'; // Normal - gri
      case 1: return '#fbbf24'; // 1 yıldızlı - sarı
      case 2: return '#f59e0b'; // 2 yıldızlı - turuncu
      case 3: return '#d97706'; // 3 yıldızlı - koyu turuncu
      default: return '#6b7280';
    }
  };

  const getEliteLevelText = (level) => {
    switch (level) {
      case 0: return 'Normal';
      case 1: return '1⭐';
      case 2: return '2⭐';
      case 3: return '3⭐';
      default: return 'Normal';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Konum alınıyor...</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="location-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>Konum alınamadı</Text>
        <TouchableOpacity style={styles.retryButton} onPress={getCurrentLocation}>
          <Text style={styles.retryButtonText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* 30km radius circle */}
        <Circle
          center={{
            latitude: location.latitude,
            longitude: location.longitude,
          }}
          radius={30000} // 30km in meters
          strokeColor="#6366f1"
          strokeWidth={2}
          fillColor="rgba(99, 102, 241, 0.1)"
        />

        {/* Nearby users markers */}
        {nearbyUsers.map((user) => (
          <Marker
            key={user.id}
            coordinate={{
              latitude: user.latitude,
              longitude: user.longitude,
            }}
            onPress={() => handleUserMarkerPress(user)}
          >
            <View style={[
              styles.markerContainer,
              { backgroundColor: getMarkerColor(user.eliteLevel) }
            ]}>
              <Text style={styles.markerText}>
                {getEliteLevelText(user.eliteLevel)}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Selected user card */}
      {selectedUser && (
        <View style={styles.userCard}>
          <View style={styles.userCardHeader}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {selectedUser.firstName} {selectedUser.lastName}
              </Text>
              <View style={styles.eliteLevel}>
                <Ionicons 
                  name="star" 
                  size={14} 
                  color={getMarkerColor(selectedUser.eliteLevel)} 
                />
                <Text style={[styles.eliteLevelText, { color: getMarkerColor(selectedUser.eliteLevel) }]}>
                  {getEliteLevelText(selectedUser.eliteLevel)}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedUser(null)}
            >
              <Ionicons name="close" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.userCardActions}>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => handleUserCardPress(selectedUser)}
            >
              <Ionicons name="person-outline" size={16} color="#6366f1" />
              <Text style={styles.profileButtonText}>Profili Gör</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.messageButton}>
              <Ionicons name="chatbubble-outline" size={16} color="#fff" />
              <Text style={styles.messageButtonText}>Mesaj</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Stats overlay */}
      <View style={styles.statsOverlay}>
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>30km Çevresinde</Text>
          <Text style={styles.statsNumber}>{nearbyUsers.length}</Text>
          <Text style={styles.statsLabel}>kullanıcı</Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Elit Seviyeleri:</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#6b7280' }]} />
            <Text style={styles.legendText}>Normal</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#fbbf24' }]} />
            <Text style={styles.legendText}>1⭐</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
            <Text style={styles.legendText}>2⭐</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#d97706' }]} />
            <Text style={styles.legendText}>3⭐</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: width,
    height: height,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#ef4444',
    marginTop: 12,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  markerText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userCard: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  eliteLevel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eliteLevelText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  closeButton: {
    padding: 4,
  },
  userCardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  profileButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
  },
  profileButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#6366f1',
    borderRadius: 6,
  },
  messageButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  statsOverlay: {
    position: 'absolute',
    top: 50,
    right: 20,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statsTitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statsNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  statsLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  legend: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    fontSize: 10,
    color: '#6b7280',
  },
});
