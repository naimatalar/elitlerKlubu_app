import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { userService } from '../services/userService';

const { width } = Dimensions.get('window');

export default function UserProfileScreen({ route, navigation }) {
  const { userId, user: initialUser } = route.params;
  const [user, setUser] = useState(initialUser || null);
  const [isLoading, setIsLoading] = useState(!initialUser);
  const [userAssets, setUserAssets] = useState([]);

  useEffect(() => {
    if (!initialUser) {
      loadUserProfile();
    }
    if (user) {
      setUserAssets(user.userAssets || []);
    }
  }, [userId, initialUser]);

  const loadUserProfile = async () => {
    setIsLoading(true);
    try {
      const result = await userService.getUserById(userId);
      if (result.success) {
        setUser(result.data);
        setUserAssets(result.data.userAssets || []);
      } else {
        Alert.alert('Hata', result.error);
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Hata', 'Kullanıcı profili yüklenemedi');
      navigation.goBack();
    } finally {
      setIsLoading(false);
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

  const renderAssetItem = ({ item }) => (
    <View style={styles.assetCard}>
      <View style={styles.assetImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.assetImage} />
        ) : (
          <View style={styles.assetPlaceholder}>
            <Ionicons name="image-outline" size={30} color="#9ca3af" />
          </View>
        )}
      </View>
      
      <View style={styles.assetInfo}>
        <Text style={styles.assetName}>{item.name}</Text>
        <Text style={styles.assetType}>{item.type}</Text>
        {item.description && (
          <Text style={styles.assetDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View style={styles.assetDetails}>
          {item.estimatedValue && (
            <Text style={styles.assetValue}>
              ~{item.estimatedValue.toLocaleString()} ₺
            </Text>
          )}
          {item.elitePoints > 0 && (
            <View style={styles.elitePoints}>
              <Ionicons name="star" size={12} color="#fbbf24" />
              <Text style={styles.elitePointsText}>{item.elitePoints} puan</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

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
        <Text style={styles.errorText}>Kullanıcı bulunamadı</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileImageContainer}>
          {user.profilePictureUrl ? (
            <Image source={{ uri: user.profilePictureUrl }} style={styles.profileImage} />
          ) : (
            <View style={styles.profileImagePlaceholder}>
              <Text style={styles.profileImageText}>
                {user.firstName?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          )}
        </View>
        
        <Text style={styles.userName}>
          {user.firstName} {user.lastName}
        </Text>
        
        <View style={styles.eliteBadge}>
          <Ionicons 
            name="star" 
            size={16} 
            color={getEliteLevelColor(user.eliteLevel)} 
          />
          <Text style={[styles.eliteBadgeText, { color: getEliteLevelColor(user.eliteLevel) }]}>
            {getEliteLevelText(user.eliteLevel)}
          </Text>
        </View>

        <View style={styles.statusContainer}>
          <View style={[
            styles.statusDot, 
            { backgroundColor: user.isOnline ? '#10b981' : '#6b7280' }
          ]} />
          <Text style={styles.statusText}>
            {user.isOnline ? 'Çevrimiçi' : 'Son görülme: ' + new Date(user.lastSeen).toLocaleDateString('tr-TR')}
          </Text>
        </View>
      </View>

      {/* Bio */}
      {user.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hakkında</Text>
          <Text style={styles.bioText}>{user.bio}</Text>
        </View>
      )}

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bilgiler</Text>
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={20} color="#6b7280" />
          <Text style={styles.infoText}>
            Üyelik: {new Date(user.createdAt).toLocaleDateString('tr-TR')}
          </Text>
        </View>
        {user.dateOfBirth && (
          <View style={styles.infoItem}>
            <Ionicons name="cake-outline" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              Doğum: {new Date(user.dateOfBirth).toLocaleDateString('tr-TR')}
            </Text>
          </View>
        )}
      </View>

      {/* User Assets */}
      {userAssets.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Varlıklar ({userAssets.length})</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.assetsScrollView}
          >
            {userAssets.map((asset, index) => (
              <View key={asset.id || index} style={styles.assetCard}>
                <View style={styles.assetImageContainer}>
                  {asset.imageUrl ? (
                    <Image source={{ uri: asset.imageUrl }} style={styles.assetImage} />
                  ) : (
                    <View style={styles.assetPlaceholder}>
                      <Ionicons name="image-outline" size={30} color="#9ca3af" />
                    </View>
                  )}
                </View>
                
                <View style={styles.assetInfo}>
                  <Text style={styles.assetName}>{asset.name}</Text>
                  <Text style={styles.assetType}>{asset.type}</Text>
                  {asset.estimatedValue && (
                    <Text style={styles.assetValue}>
                      ~{asset.estimatedValue.toLocaleString()} ₺
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.messageButton}>
          <Ionicons name="chatbubble-outline" size={20} color="#fff" />
          <Text style={styles.messageButtonText}>Mesaj Gönder</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.friendButton}>
          <Ionicons name="person-add-outline" size={20} color="#6366f1" />
          <Text style={styles.friendButtonText}>Arkadaş Ekle</Text>
        </TouchableOpacity>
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  eliteBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#6b7280',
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
    marginBottom: 12,
  },
  bioText: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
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
  assetsScrollView: {
    marginTop: 8,
  },
  assetCard: {
    width: 150,
    marginRight: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  assetImageContainer: {
    height: 100,
    backgroundColor: '#e5e7eb',
  },
  assetImage: {
    width: '100%',
    height: '100%',
  },
  assetPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  assetInfo: {
    padding: 12,
  },
  assetName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  assetType: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  assetDescription: {
    fontSize: 12,
    color: '#4b5563',
    marginBottom: 8,
  },
  assetDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assetValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  elitePoints: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  elitePointsText: {
    fontSize: 10,
    color: '#fbbf24',
    marginLeft: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  messageButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  messageButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  friendButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  friendButtonText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
