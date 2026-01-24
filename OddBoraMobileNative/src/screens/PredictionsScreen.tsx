import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../services/supabase';
import { Prediction } from '../types';

const PredictionsScreen = ({ navigation }: any) => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'closed'>('active');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPredictions();
  }, [filter]);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      let query = supabase.from('predictions').select('*');

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setPredictions(data || []);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = predictions.filter((pred) =>
    pred.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Predictions</Text>
      </View>

      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#9ca3af" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search predictions..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
          onPress={() => setFilter('active')}
        >
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'closed' && styles.filterButtonActive]}
          onPress={() => setFilter('closed')}
        >
          <Text style={[styles.filterText, filter === 'closed' && styles.filterTextActive]}>
            Closed
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" style={styles.loader} />
      ) : (
        <ScrollView style={styles.content}>
          {filteredPredictions.map((prediction) => (
            <TouchableOpacity
              key={prediction.id}
              style={styles.card}
              onPress={() => navigation.navigate('PredictionDetail', { prediction })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{prediction.title}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    prediction.status === 'active' && styles.statusActive,
                    prediction.status === 'closed' && styles.statusClosed,
                  ]}
                >
                  <Text style={styles.statusText}>{prediction.status.toUpperCase()}</Text>
                </View>
              </View>

              <Text style={styles.cardDescription} numberOfLines={2}>
                {prediction.description}
              </Text>

              <View style={styles.oddsContainer}>
                <View style={styles.oddsBox}>
                  <Text style={styles.oddsLabel}>YES</Text>
                  <Text style={styles.oddsValue}>{prediction.odds.toFixed(2)}x</Text>
                  <Text style={styles.betCount}>${prediction.total_yes_bets}</Text>
                </View>
                <View style={styles.oddsBox}>
                  <Text style={styles.oddsLabel}>NO</Text>
                  <Text style={styles.oddsValue}>
                    {(2 - prediction.odds).toFixed(2)}x
                  </Text>
                  <Text style={styles.betCount}>${prediction.total_no_bets}</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{prediction.category}</Text>
                </View>
                <Text style={styles.dateText}>
                  Closes: {new Date(prediction.closes_at).toLocaleDateString()}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

          {filteredPredictions.length === 0 && (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="inbox" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>No predictions found</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#6366f1',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 15,
    padding: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    gap: 10,
    marginBottom: 15,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
  },
  filterButtonActive: {
    backgroundColor: '#6366f1',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#d1fae5',
  },
  statusClosed: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 15,
  },
  oddsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  oddsBox: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  oddsLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  oddsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 4,
  },
  betCount: {
    fontSize: 12,
    color: '#9ca3af',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 15,
  },
});

export default PredictionsScreen;
