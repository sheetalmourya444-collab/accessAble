import { useState } from 'react';
import {
    Alert,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

export default function SmartNavigation() {
  const [destination, setDestination] = useState('');

  const openNavigation = async () => {
    if (!destination.trim()) {
      Alert.alert(
        'Destination Required',
        'Please enter your destination.'
      );
      return;
    }

    const url =
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=walking`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Error',
        'Unable to open Google Maps.'
      );
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>
        Smart Navigation
      </Text>

      <Text style={styles.subtitle}>
        Find directions to your destination
      </Text>

      <View style={styles.iconCircle}>
        <Text style={styles.icon}>🧭</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>
          Enter Destination
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter place or address"
          placeholderTextColor="#777"
          value={destination}
          onChangeText={setDestination}
        />

        <Pressable
          style={styles.button}
          onPress={openNavigation}
        >
          <Text style={styles.buttonText}>
            Open Navigation
          </Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          Important Information
        </Text>

        <Text style={styles.infoText}>
          Google Maps will open walking directions.
          Always check the route and confirm that it
          is suitable for your accessibility needs.
          Walking directions do not guarantee wheelchair
          accessibility.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F2F6FC',
    padding: 22,
    alignItems: 'center',
  },

  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#123B63',
    marginTop: 35,
  },

  subtitle: {
    fontSize: 15,
    color: '#555',
    marginTop: 8,
    textAlign: 'center',
  },

  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#DCEBFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },

  icon: {
    fontSize: 55,
  },

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    elevation: 3,
  },

  label: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123B63',
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: '#C8D6E5',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#222',
  },

  button: {
    backgroundColor: '#1769AA',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  infoCard: {
    width: '100%',
    backgroundColor: '#DCEBFA',
    padding: 18,
    borderRadius: 14,
    marginTop: 25,
  },

  infoTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123B63',
    marginBottom: 8,
  },

  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333',
  },
});