import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Prediction } from '../types';

const PredictionDetailScreen = ({ route, navigation }: any) => {
  const { prediction } = route.params as { prediction: Prediction };
  const [betAmount, setBetAmount] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<'yes' | 'no' | null>(null);

  const handlePlaceBet = () => {
    if (!selectedPosition) {
      Alert.alert('Error', 'Please select YES or NO');
      return;
    }

    if (!betAmount || parseFloat(betAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid bet amount');
      return;
    }

    Alert.alert(
      'Confirm Bet',
      `Place $${betAmount} on ${selectedPosition.toUpperCase()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            // TODO: Implement bet placement logic
            Alert.alert('Success', 'Bet placed successfully!');
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Prediction Details</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{prediction.title}</Text>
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

          <Text style={styles.description}>{prediction.description}</Text>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="tag" size={20} color="#6b7280" />
            <Text style={styles.infoText}>{prediction.category}</Text>
          </View>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="calendar" size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              Closes: {new Date(prediction.closes_at).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Current Odds</Text>
          <View style={styles.oddsContainer}>
            <View style={styles.oddsBox}>
              <Text style={styles.oddsLabel}>YES</Text>
              <Text style={styles.oddsValue}>{prediction.odds.toFixed(2)}x</Text>
              <Text style={styles.totalBets}>Total: ${prediction.total_yes_bets}</Text>
            </View>
            <View style={styles.oddsBox}>
              <Text style={styles.oddsLabel}>NO</Text>
              <Text style={styles.oddsValue}>{(2 - prediction.odds).toFixed(2)}x</Text>
              <Text style={styles.totalBets}>Total: ${prediction.total_no_bets}</Text>
            </View>
          </View>
        </View>

        {prediction.status === 'active' && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Place Your Bet</Text>

            <View style={styles.positionSelector}>
              <TouchableOpacity
                style={[
                  styles.positionButton,
                  selectedPosition === 'yes' && styles.positionButtonSelected,
                ]}
                onPress={() => setSelectedPosition('yes')}
              >
                <Text
                  style={[
                    styles.positionButtonText,
                    selectedPosition === 'yes' && styles.positionButtonTextSelected,
                  ]}
                >
                  YES
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.positionButton,
                  selectedPosition === 'no' && styles.positionButtonSelected,
                ]}
                onPress={() => setSelectedPosition('no')}
              >
                <Text
                  style={[
                    styles.positionButtonText,
                    selectedPosition === 'no' && styles.positionButtonTextSelected,
                  ]}
                >
                  NO
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Bet Amount ($)</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                value={betAmount}
                onChangeText={setBetAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {betAmount && selectedPosition && (
              <View style={styles.potentialWin}>
                <Text style={styles.potentialWinLabel}>Potential Win:</Text>
                <Text style={styles.potentialWinValue}>
                  ${(
                    parseFloat(betAmount) *
                    (selectedPosition === 'yes'
                      ? prediction.odds
                      : 2 - prediction.odds)
                  ).toFixed(2)}
                </Text>
              </View>
            )}

            <TouchableOpacity style={styles.betButton} onPress={handlePlaceBet}>
              <Text style={styles.betButtonText}>Place Bet</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#d1fae5',
  },
  statusClosed: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 15,
  },
  oddsContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  oddsBox: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  oddsLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  oddsValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 8,
  },
  totalBets: {
    fontSize: 12,
    color: '#9ca3af',
  },
  positionSelector: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  positionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  positionButtonSelected: {
    borderColor: '#6366f1',
    backgroundColor: '#eef2ff',
  },
  positionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6b7280',
  },
  positionButtonTextSelected: {
    color: '#6366f1',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
  },
  potentialWin: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  potentialWinLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  potentialWinValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10b981',
  },
  betButton: {
    backgroundColor: '#6366f1',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  betButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default PredictionDetailScreen;
