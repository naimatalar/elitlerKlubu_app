import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/authService';

export default function MessagesScreen({ navigation }) {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadCurrentUser();
    loadConversations();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await authService.getCurrentUser();
      setCurrentUser(user);
    } catch (error) {
      console.error('Current user load error:', error);
    }
  };

  const loadConversations = async () => {
    setIsLoading(true);
    
    // Mock conversations - Gerçek uygulamada SignalR hub'dan gelecek
    const mockConversations = [
      {
        id: '1',
        otherUser: {
          id: '2',
          firstName: 'Ayşe',
          lastName: 'Yılmaz',
          profilePictureUrl: null,
          isOnline: true,
          eliteLevel: 1,
        },
        lastMessage: {
          text: 'Merhaba! Nasılsın?',
          timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 dakika önce
          isFromCurrentUser: false,
        },
        unreadCount: 2,
      },
      {
        id: '2',
        otherUser: {
          id: '3',
          firstName: 'Mehmet',
          lastName: 'Kaya',
          profilePictureUrl: null,
          isOnline: false,
          eliteLevel: 2,
        },
        lastMessage: {
          text: 'Teşekkürler, görüşürüz!',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 saat önce
          isFromCurrentUser: true,
        },
        unreadCount: 0,
      },
      {
        id: '3',
        otherUser: {
          id: '4',
          firstName: 'Zeynep',
          lastName: 'Demir',
          profilePictureUrl: null,
          isOnline: true,
          eliteLevel: 0,
        },
        lastMessage: {
          text: 'Harika bir gün!',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 gün önce
          isFromCurrentUser: false,
        },
        unreadCount: 1,
      },
    ];

    // Simulate API delay
    setTimeout(() => {
      setConversations(mockConversations);
      setIsLoading(false);
    }, 1000);
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    
    if (diff < 1000 * 60) { // 1 dakikadan az
      return 'Şimdi';
    } else if (diff < 1000 * 60 * 60) { // 1 saatten az
      return `${Math.floor(diff / (1000 * 60))}dk`;
    } else if (diff < 1000 * 60 * 60 * 24) { // 1 günden az
      return `${Math.floor(diff / (1000 * 60 * 60))}sa`;
    } else {
      return timestamp.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'short',
      });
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

  const getEliteLevelColor = (level) => {
    switch (level) {
      case 0: return '#6b7280';
      case 1: return '#fbbf24';
      case 2: return '#f59e0b';
      case 3: return '#d97706';
      default: return '#6b7280';
    }
  };

  const handleConversationPress = (conversation) => {
    // Chat screen'e yönlendir - şimdilik alert göster
    Alert.alert(
      'Chat',
      `${conversation.otherUser.firstName} ile sohbet başlatılacak`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Başlat', onPress: () => {
          // Navigation.navigate('Chat', { conversationId: conversation.id })
          console.log('Chat başlatıldı:', conversation.id);
        }}
      ]
    );
  };

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => handleConversationPress(item)}
    >
      <View style={styles.avatarContainer}>
        {item.otherUser.profilePictureUrl ? (
          <Text style={styles.avatarText}>
            {item.otherUser.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </Text>
        ) : (
          <Text style={styles.avatarText}>
            {item.otherUser.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </Text>
        )}
        {item.otherUser.isOnline && (
          <View style={styles.onlineIndicator} />
        )}
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.userName}>
            {item.otherUser.firstName} {item.otherUser.lastName}
          </Text>
          <View style={styles.headerRight}>
            <View style={[
              styles.eliteBadge,
              { backgroundColor: getEliteLevelColor(item.otherUser.eliteLevel) }
            ]}>
              <Text style={styles.eliteBadgeText}>
                {getEliteLevelText(item.otherUser.eliteLevel)}
              </Text>
            </View>
            <Text style={styles.timestamp}>
              {formatTimestamp(item.lastMessage.timestamp)}
            </Text>
          </View>
        </View>

        <View style={styles.messagePreview}>
          <Text 
            style={[
              styles.lastMessage,
              item.lastMessage.isFromCurrentUser && styles.lastMessageFromMe
            ]}
            numberOfLines={1}
          >
            {item.lastMessage.isFromCurrentUser ? 'Sen: ' : ''}
            {item.lastMessage.text}
          </Text>
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>
                {item.unreadCount > 99 ? '99+' : item.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Mesajlar yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mesajlar</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color="#6366f1" />
        </TouchableOpacity>
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color="#d1d5db" />
          <Text style={styles.emptyTitle}>Henüz mesajınız yok</Text>
          <Text style={styles.emptySubtitle}>
            Yakındaki kullanıcılarla sohbet başlatın
          </Text>
          <TouchableOpacity
            style={styles.startChatButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.startChatButtonText}>Kullanıcıları Keşfet</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversationItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Info Card */}
      <View style={styles.infoCard}>
        <Ionicons name="information-circle-outline" size={20} color="#6366f1" />
        <Text style={styles.infoText}>
          SignalR hub ile gerçek zamanlı mesajlaşma
        </Text>
      </View>
    </View>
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
  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  searchButton: {
    padding: 8,
  },
  listContainer: {
    paddingVertical: 8,
  },
  conversationItem: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatarText: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6366f1',
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 50,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#fff',
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eliteBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  eliteBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#6b7280',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lastMessage: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
  },
  lastMessageFromMe: {
    color: '#4b5563',
  },
  unreadBadge: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  startChatButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startChatButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#eff6ff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    margin: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  infoText: {
    fontSize: 12,
    color: '#1e40af',
    marginLeft: 8,
  },
});
