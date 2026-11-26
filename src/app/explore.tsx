import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type Place = {
  id: number;
  name: string;
  type: string;
  wheelchair: string;
  lat: number;
  lon: number;
};

type PlacesResponse = {
  success: boolean;
  count: number;
  places: Place[];
};

const API_URL = 'http://10.143.64.181:8000';

export default function ExploreScreen() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    'Find accessible places near your location.'
  );
  const [searched, setSearched] = useState(false);

  const findPlaces = async () => {
    if (loading) return;

    setLoading(true);
    setSearched(false);
    setPlaces([]);
    setMessage('Getting your location...');

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setMessage('Location permission was not granted.');

        Alert.alert(
          'Permission Required',
          'Please allow location permission to find nearby places.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const latitude = location.coords.latitude;
      const longitude = location.coords.longitude;

      setMessage('Searching nearby accessible places...');

      const response = await fetch(
        `${API_URL}/accessible-places?lat=${latitude}&lon=${longitude}`
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data: PlacesResponse = await response.json();

      if (!data.success || !Array.isArray(data.places)) {
        throw new Error('Invalid response from backend.');
      }

      const results = data.places
        .filter(
          (place) =>
            Number.isFinite(place.lat) &&
            Number.isFinite(place.lon)
        )
        .sort((a, b) => {
          if (a.wheelchair === 'yes' && b.wheelchair !== 'yes') {
            return -1;
          }

          if (a.wheelchair !== 'yes' && b.wheelchair === 'yes') {
            return 1;
          }

          return 0;
        });

      setPlaces(results);
      setSearched(true);

      setMessage(
        results.length > 0
          ? `Found ${results.length} places with wheelchair information.`
          : 'No places with recorded wheelchair information were found nearby.'
      );
    } catch (error: any) {
      console.log('Explore error:', error);

      setMessage(
        'Could not find places. Check your internet and backend connection.'
      );

      Alert.alert(
        'Search Error',
        error?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const openDirections = async (place: Place) => {
    const url =
      `https://www.google.com/maps/dir/?api=1` +
      `&destination=${place.lat},${place.lon}` +
      `&travelmode=walking`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Could not open Google Maps.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.heading}>Explore Places</Text>
        <Text style={styles.subtitle}>
          Discover places around you
        </Text>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerIcon}>♿</Text>

        <Text style={styles.bannerTitle}>
          Accessible Places
        </Text>

        <Text style={styles.bannerText}>
          Find nearby places with wheelchair accessibility information.
        </Text>

        <Pressable
          style={[
            styles.searchButton,
            loading && styles.disabledButton,
          ]}
          onPress={findPlaces}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>
            {loading ? 'Searching...' : 'Find Nearby Places'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.navigationCard}>
        <Text style={styles.cardTitle}>
          Smart Navigation
        </Text>

        <Text style={styles.cardText}>
          Open walking directions to a selected nearby place using Google Maps.
        </Text>

        <Text style={styles.note}>
          Walking directions are not guaranteed to be wheelchair-accessible.
        </Text>
      </View>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#176B87"
          style={styles.loader}
        />
      )}

      <Text style={styles.status}>{message}</Text>

      {searched && places.length > 0 && (
        <Text style={styles.resultsHeading}>
          Nearby Places
        </Text>
      )}

      {searched &&
        places.map((place) => (
          <View key={String(place.id)} style={styles.placeCard}>
            <Text style={styles.placeName}>
              {place.name}
            </Text>

            <Text style={styles.placeType}>
              Category: {place.type}
            </Text>

            <Text
              style={[
                styles.accessibility,
                place.wheelchair === 'yes'
                  ? styles.accessible
                  : styles.limited,
              ]}
            >
              Wheelchair access:{' '}
              {place.wheelchair === 'yes'
                ? 'Marked accessible'
                : place.wheelchair === 'limited'
                  ? 'Limited access'
                  : 'Not confirmed'}
            </Text>

            <Pressable
              style={styles.directionButton}
              onPress={() => openDirections(place)}
            >
              <Text style={styles.directionText}>
                Open Directions
              </Text>
            </Pressable>
          </View>
        ))}

      <Text style={styles.disclaimer}>
        Accessibility information is provided by OpenStreetMap
        contributors. Information may be incomplete or outdated.
        Please verify accessibility before relying on it.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8FA',
  },
  content: {
    paddingBottom: 30,
  },
  header: {
    padding: 24,
    paddingTop: 35,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#123B50',
  },
  subtitle: {
    fontSize: 15,
    color: '#647783',
    marginTop: 5,
  },
  banner: {
    backgroundColor: '#DDF2F5',
    margin: 16,
    padding: 22,
    borderRadius: 18,
    alignItems: 'center',
  },
  bannerIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#123B50',
  },
  bannerText: {
    fontSize: 14,
    color: '#425B68',
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 21,
  },
  searchButton: {
    backgroundColor: '#176B87',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  navigationCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 15,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#123B50',
  },
  cardText: {
    fontSize: 14,
    color: '#52636D',
    marginTop: 8,
    lineHeight: 21,
  },
  note: {
    fontSize: 12,
    color: '#946B22',
    marginTop: 10,
  },
  loader: {
    marginTop: 25,
  },
  status: {
    margin: 18,
    color: '#234B5B',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  resultsHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#123B50',
    marginHorizontal: 18,
    marginBottom: 12,
  },
  placeCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 17,
    borderRadius: 14,
    elevation: 2,
  },
  placeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#123B50',
  },
  placeType: {
    color: '#647783',
    marginTop: 7,
  },
  accessibility: {
    marginTop: 7,
    fontWeight: '600',
  },
  accessible: {
    color: '#176B55',
  },
  limited: {
    color: '#946B22',
  },
  directionButton: {
    backgroundColor: '#176B87',
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    alignItems: 'center',
  },
  directionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  disclaimer: {
    color: '#687983',
    fontSize: 12,
    lineHeight: 18,
    margin: 18,
    marginBottom: 30,
  },
});