import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { userService } from '../services/userService';

export default function HomeScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [location, setLocation] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('all'); // 'all', 'male', 'female'

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (location) {
      loadUsers(true);
    }
  }, [location]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Konum İzni', 'Konum izni verilmedi. Yakındaki kullanıcıları göremeyeceksiniz.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.error('Konum alınamadı:', error);
      Alert.alert('Hata', 'Konum alınamadı');
    }
  };

  const loadUsers = async (isRefresh = false) => {
    if (!location) return;

    const currentPage = isRefresh ? 1 : page;
    
    setIsLoading(true);
    if (isRefresh) {
      setIsRefreshing(true);
    }

    try {
      const result = await userService.getNearbyUsers(
        location.latitude,
        location.longitude,
        30, // 30km radius
        null, // eliteLevel filter
        currentPage,
        20 // pageSize
      );

      if (result.success) {
        const newUsers = result.data.users || result.data || [];
        
        if (isRefresh) {
          setUsers(newUsers);
          setPage(2);
        } else {
          setUsers(prevUsers => [...prevUsers, ...newUsers]);
          setPage(prevPage => prevPage + 1);
        }
        
        setHasMore(newUsers.length === 20);
      } else {
        Alert.alert('Hata', result.error);
      }
    } catch (error) {
      Alert.alert('Hata', 'Kullanıcılar yüklenemedi');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const onRefresh = () => {
    setPage(1);
    setHasMore(true);
    loadUsers(true);
  };

  const loadMore = () => {
    if (!isLoading && hasMore) {
      loadUsers(false);
    }
  };

  const handleUserPress = (user) => {
    navigation.navigate('UserProfile', { userId: user.id, user });
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={styles.userCard}
      onPress={() => handleUserPress(item)}
    >
      <View style={styles.userInfo}>
        <View style={styles.avatarContainer}>
          {item.profilePictureUrl ? (
            <Text style={styles.avatarText}>
              {item.firstName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          ) : (
            <Text style={styles.avatarText}>
              {item.firstName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          )}
        </View>
        
        <View style={styles.userDetails}>
          <Text style={styles.userName}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.userBio}>
            {item.bio || 'Bio bilgisi yok'}
          </Text>
          <View style={styles.eliteLevel}>
            <Ionicons 
              name="star" 
              size={14} 
              color={item.eliteLevel > 0 ? "#fbbf24" : "#d1d5db"} 
            />
            <Text style={styles.eliteLevelText}>
              {item.eliteLevel === 0 ? 'Normal' : 
               item.eliteLevel === 1 ? '1 Yıldızlı' :
               item.eliteLevel === 2 ? '2 Yıldızlı' : '3 Yıldızlı'}
            </Text>
          </View>
        </View>
        
        <View style={styles.userStatus}>
          <View style={[
            styles.statusDot, 
            { backgroundColor: item.isOnline ? '#10b981' : '#6b7280' }
          ]} />
          <Text style={styles.statusText}>
            {item.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#6366f1" />
      </View>
    );
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchText || 
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchText.toLowerCase());
    
    // Gender filter - Backend'den gelen veriye göre ayarlanabilir
    const matchesGender = genderFilter === 'all' || true; // Şimdilik tüm kullanıcıları göster
    
    return matchesSearch && matchesGender;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Yakındaki Kullanıcılar</Text>
        <Text style={styles.headerSubtitle}>
          {location ? '30km çevresinde' : 'Konum alınıyor...'}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Kullanıcı ara..."
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, genderFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setGenderFilter('all')}
        >
          <Text style={[styles.filterButtonText, genderFilter === 'all' && styles.filterButtonTextActive]}>
            Tümü
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, genderFilter === 'male' && styles.filterButtonActive]}
          onPress={() => setGenderFilter('male')}
        >
          <Text style={[styles.filterButtonText, genderFilter === 'male' && styles.filterButtonTextActive]}>
            Erkek
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, genderFilter === 'female' && styles.filterButtonActive]}
          onPress={() => setGenderFilter('female')}
        >
          <Text style={[styles.filterButtonText, genderFilter === 'female' && styles.filterButtonTextActive]}>
            Kadın
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1f2937',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#f3f4f6',
  },
  filterButtonActive: {
    backgroundColor: '#6366f1',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 20,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userInfo: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  userBio: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  eliteLevel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eliteLevelText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  userStatus: {
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    color: '#6b7280',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
