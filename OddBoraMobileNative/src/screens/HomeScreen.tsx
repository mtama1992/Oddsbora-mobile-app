import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const HomeScreen = ({ navigation }: any) => {
  console.log('HomeScreen rendering');
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>OddBora</Text>
          <Text style={styles.subtitle}>Prediction Market Platform</Text>
        </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <MaterialCommunityIcons name="chart-line" size={32} color="#6366f1" />
          <Text style={styles.statValue}>1,234</Text>
          <Text style={styles.statLabel}>Active Markets</Text>
        </View>
        <View style={styles.statBox}>
          <MaterialCommunityIcons name="account-group" size={32} color="#6366f1" />
          <Text style={styles.statValue}>45.2K</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
        <View style={styles.statBox}>
          <MaterialCommunityIcons name="currency-usd" size={32} color="#6366f1" />
          <Text style={styles.statValue}>$2.5M</Text>
          <Text style={styles.statLabel}>Total Volume</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Predictions</Text>
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate('Predictions')}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Will Team A Win?</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Sports</Text>
            </View>
          </View>
          <Text style={styles.cardDescription}>
            Predict the outcome of the upcoming championship match
          </Text>
          <View style={styles.oddsContainer}>
            <View style={styles.oddsBox}>
              <Text style={styles.oddsLabel}>YES</Text>
              <Text style={styles.oddsValue}>2.5x</Text>
            </View>
            <View style={styles.oddsBox}>
              <Text style={styles.oddsLabel}>NO</Text>
              <Text style={styles.oddsValue}>1.8x</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="plus-circle" size={24} color="#6366f1" />
          <Text style={styles.actionButtonText}>Deposit Funds</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="trophy" size={24} color="#6366f1" />
          <Text style={styles.actionButtonText}>View Leaderboard</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#6366f1',
  },
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#6366f1',
    padding: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e7ff',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    marginHorizontal: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  badge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#1e40af',
    fontWeight: '600',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 15,
  },
  oddsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  oddsBox: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  oddsLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  oddsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  actionButtonText: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 15,
    fontWeight: '500',
  },
});

export default HomeScreen;
