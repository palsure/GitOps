/**
 * Demo React Native App - Unified GitOps Platform
 * PlatformCon 2026
 * 
 * Mobile client demonstrating integration with GitOps-managed backend services.
 */

import React, {useState, useEffect} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

interface Item {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

interface HealthStatus {
  status: string;
  timestamp: string;
}

// Configure your API URL here
const API_URL = 'http://localhost:3000';

const App = (): React.JSX.Element => {
  const [items, setItems] = useState<Item[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth();
    fetchItems();
  }, []);

  const fetchHealth = async () => {
    try {
      const response = await fetch(`${API_URL}/health`);
      const data = await response.json();
      setHealth(data);
    } catch (err) {
      console.error('Failed to fetch health:', err);
    }
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/items`);
      const data = await response.json();
      setItems(data.items || []);
      setError(null);
    } catch (err) {
      setError('Failed to fetch items. Is the API running?');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async () => {
    if (!newItemName.trim()) return;

    try {
      const response = await fetch(`${API_URL}/api/items`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: newItemName,
          description: newItemDescription,
        }),
      });

      if (response.ok) {
        setNewItemName('');
        setNewItemDescription('');
        fetchItems();
      }
    } catch (err) {
      setError('Failed to create item');
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await fetch(`${API_URL}/api/items/${id}`, {method: 'DELETE'});
      fetchItems();
    } catch (err) {
      setError('Failed to delete item');
    }
  };

  const renderItem = ({item}: {item: Item}) => (
    <View style={styles.itemCard}>
      <View style={styles.itemContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDescription}>
          {item.description || 'No description'}
        </Text>
        <Text style={styles.itemId}>{item.id}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteItem(item.id)}>
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0f1a" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Zero Broken Deploys</Text>
        <Text style={styles.subtitle}>Multi-Platform GitOps • PlatformCon 2026</Text>
        {health && (
          <View style={styles.healthBadge}>
            <View style={styles.healthDot} />
            <Text style={styles.healthText}>API: {health.status}</Text>
          </View>
        )}
      </View>

      {/* Create Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create Item</Text>
        <TextInput
          style={styles.input}
          placeholder="Item name"
          placeholderTextColor="#888"
          value={newItemName}
          onChangeText={setNewItemName}
        />
        <TextInput
          style={styles.input}
          placeholder="Description (optional)"
          placeholderTextColor="#888"
          value={newItemDescription}
          onChangeText={setNewItemDescription}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={createItem}>
          <Text style={styles.primaryButtonText}>Add Item</Text>
        </TouchableOpacity>
      </View>

      {/* Items List */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Items ({items.length})</Text>
          <TouchableOpacity style={styles.secondaryButton} onPress={fetchItems}>
            <Text style={styles.secondaryButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        {loading ? (
          <ActivityIndicator size="large" color="#00d4aa" />
        ) : items.length === 0 ? (
          <Text style={styles.empty}>No items yet. Create one above!</Text>
        ) : (
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            style={styles.list}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  header: {
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#00d4aa',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 4,
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 50,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#00d4aa',
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00d4aa',
    marginRight: 8,
  },
  healthText: {
    color: '#f0f0f0',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#1a1a2e',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333355',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f0f0f0',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#0f0f1a',
    borderWidth: 1,
    borderColor: '#333355',
    borderRadius: 8,
    padding: 12,
    color: '#f0f0f0',
    fontSize: 16,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#00d4aa',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#0f0f1a',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#333355',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  secondaryButtonText: {
    color: '#f0f0f0',
    fontSize: 14,
  },
  list: {
    maxHeight: 300,
  },
  itemCard: {
    backgroundColor: '#0f0f1a',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333355',
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f0f0f0',
  },
  itemDescription: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  itemId: {
    fontSize: 12,
    color: '#6c5ce7',
    marginTop: 4,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#e74c3c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#e74c3c',
    fontSize: 12,
  },
  error: {
    color: '#e74c3c',
    textAlign: 'center',
    padding: 16,
  },
  empty: {
    color: '#888',
    textAlign: 'center',
    padding: 24,
  },
});

export default App;

