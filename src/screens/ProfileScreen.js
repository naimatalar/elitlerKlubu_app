import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      } else {
        // Profil bilgilerini API'den çek
        const result = await authService.getProfile();
        if (result.success) {
          setUser(result.data);
        } else {
          Alert.alert('Hata', result.error);
        }
      }
    } catch (error) {
      Alert.alert('Hata', 'Profil bilgileri yüklenemedi');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            const result = await authService.logout();
            if (result.success) {
              // Navigation otomatik olarak Login ekranına yönlendirecek
              console.log('Logout successful');
            } else {
              Alert.alert('Hata', result.error);
            }
          },
        },
      ]
    );
  };

  const handleUpdateLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Konum İzni', 'Konum izni verilmedi.');
        return;
      }

      setIsUpdatingLocation(true);
      const currentLocation = await Location.getCurrentPositionAsync({});
      
      const result = await userService.updateLocation(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude
      );

      if (result.success) {
        Alert.alert('Başarılı', 'Konum güncellendi');
        // User state'ini güncelle
        setUser(prevUser => ({
          ...prevUser,
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        }));
      } else {
        Alert.alert('Hata', result.error);
      }
    } catch (error) {
      Alert.alert('Hata', 'Konum güncellenemedi');
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleChangeProfilePicture = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Fotoğraf galerisine erişim izni verilmedi.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      if (!result.canceled) {
        // Profil fotoğrafını güncelle - API entegrasyonu gerekli
        Alert.alert('Bilgi', 'Profil fotoğrafı güncelleme özelliği yakında eklenecek');
      }
    } catch (error) {
      Alert.alert('Hata', 'Fotoğraf seçilemedi');
    }
  };

  const getEliteLevelText = (level) => {
    switch (level) {
      case 0: return 'Normal Üye';
      case 1: return '1 Yıldızlı Elit';
      case 2: return '2 Yıldızlı Elit';
      case 3: return '3 Yıldızlı Elit';
      default: return 'Normal Üye';
    }
  };

  const getEliteLevelColor = (level) => {
    switch (level) {
      case 0: return '#6b7280';
      case 1: return '#fbbf24';
      case 2: return '#f59e0b';
      case 3: return '#d97706';
      default: return '#6b7280';
    }
  };

  const menuItems = [
    {
      id: 'edit-profile',
      title: 'Profili Düzenle',
      icon: 'person-outline',
      onPress: () => Alert.alert('Bilgi', 'Profil düzenleme özelliği yakında eklenecek'),
    },
    {
      id: 'my-assets',
      title: 'Varlıklarım',
      icon: 'briefcase-outline',
      onPress: () => Alert.alert('Bilgi', 'Varlık yönetimi özelliği yakında eklenecek'),
    },
    {
      id: 'settings',
      title: 'Ayarlar',
      icon: 'settings-outline',
      onPress: () => Alert.alert('Bilgi', 'Ayarlar özelliği yakında eklenecek'),
    },
    {
      id: 'help',
      title: 'Yardım',
      icon: 'help-circle-outline',
      onPress: () => Alert.alert('Bilgi', 'Yardım özelliği yakında eklenecek'),
    },
    {
      id: 'about',
      title: 'Hakkında',
      icon: 'information-circle-outline',
      onPress: () => Alert.alert('Elitler Kulübü', 'Versiyon 1.0.0\n\nGeliştirici: Elitler Kulübü Ekibi'),
    },
  ];

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Profil yükleniyor...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Profil bilgileri alınamadı</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          <TouchableOpacity onPress={handleChangeProfilePicture}>
            {user.profilePictureUrl ? (
              <Image source={{ uri: user.profilePictureUrl }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Text style={styles.profileImageText}>
                  {user.firstName?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.userName}>
          {user.firstName} {user.lastName}
        </Text>
        
        <View style={styles.eliteBadge}>
          <Ionicons 
            name="star" 
            size={18} 
            color={getEliteLevelColor(user.eliteLevel)} 
          />
          <Text style={[styles.eliteBadgeText, { color: getEliteLevelColor(user.eliteLevel) }]}>
            {getEliteLevelText(user.eliteLevel)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.locationButton}
          onPress={handleUpdateLocation}
          disabled={isUpdatingLocation}
        >
          {isUpdatingLocation ? (
            <ActivityIndicator size="small" color="#6366f1" />
          ) : (
            <>
              <Ionicons name="location-outline" size={16} color="#6366f1" />
              <Text style={styles.locationButtonText}>Konumu Güncelle</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Arkadaş</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user.userAssets?.length || 0}</Text>
          <Text style={styles.statLabel}>Varlık</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Mesaj</Text>
        </View>
      </View>

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hesap Bilgileri</Text>
        
        <View style={styles.infoItem}>
          <Ionicons name="mail-outline" size={20} color="#6b7280" />
          <Text style={styles.infoText}>{user.email}</Text>
        </View>
        
        {user.phoneNumber && (
          <View style={styles.infoItem}>
            <Ionicons name="call-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>{user.phoneNumber}</Text>
          </View>
        )}
        
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={20} color="#6b7280" />
          <Text style={styles.infoText}>
            Üyelik: {new Date(user.createdAt).toLocaleDateString('tr-TR')}
          </Text>
        </View>
        
        {user.bio && (
          <View style={styles.infoItem}>
            <Ionicons name="document-text-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>{user.bio}</Text>
          </View>
        )}
      </View>

      {/* Menu Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ayarlar</Text>
        
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <View style={styles.menuItemLeft}>
              <Ionicons name={item.icon} size={22} color="#6b7280" />
              <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#d1d5db" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutButtonText}>Çıkış Yap</Text>
      </TouchableOpacity>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>Elitler Kulübü v1.0.0</Text>
        <Text style={styles.appInfoSubtext}>Backend API ile entegre</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
  },
  header: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#6366f1',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  eliteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  eliteBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  locationButtonText: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '500',
    marginLeft: 6,
  },
  statsContainer: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    marginVertical: 8,
    paddingVertical: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#4b5563',
    marginLeft: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#1f2937',
    marginLeft: 12,
  },
  logoutButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginVertical: 8,
    marginHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  appInfoText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  appInfoSubtext: {
    fontSize: 12,
    color: '#9ca3af',
  },
});
