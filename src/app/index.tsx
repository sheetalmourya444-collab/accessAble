import { router } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const features = [
  {
    icon: '👁️',
    title: 'Visual Assistance',
    description: 'Camera-based surroundings assistance',
    route: '/visual-assistance',
  },
  {
    icon: '♿',
    title: 'Wheelchair Accessibility',
    description: 'Find ramps, lifts and accessible places',
    route: '/explore',
  },
  {
    icon: '📍',
    title: 'Accessible Places',
    description: 'Explore accessibility-friendly locations',
    route: '/explore',
  },
  {
    icon: '🎙️',
    title: 'Voice Assistant',
    description: 'Use voice to interact with the app',
    route: '/voice-assistance',
  },
  {
    icon: '🧭',
    title: 'Smart Navigation',
    description: 'Get directions to your destination',
    route: '/smart-navigation',
  },
];

export default function HomeScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>AccessAble</Text>
        <Text style={styles.tagline}>
          Accessibility made easier for everyone.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>Welcome!</Text>

        <Text style={styles.subtitle}>
          How can we help you today?
        </Text>

        {features.map((item, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${item.description}`}
            onPress={() => router.push(item.route as any)}
          >
            <Text style={styles.icon}>{item.icon}</Text>

            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>
                {item.title}
              </Text>

              <Text style={styles.description}>
                {item.description}
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            About AccessAble
          </Text>

          <Text style={styles.infoText}>
            AccessAble uses technology to support people
            with different accessibility needs through
            visual assistance, voice interaction,
            accessible place discovery and navigation.
          </Text>
        </View>

        <Text style={styles.footer}>
          Designed for an accessible world
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F6FC',
  },

  scrollContent: {
    flexGrow: 1,
  },

  header: {
    backgroundColor: '#123B63',
    padding: 28,
    paddingTop: 55,
    paddingBottom: 35,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },

  tagline: {
    color: '#FFFFFF',
    fontSize: 15,
    marginTop: 10,
  },

  content: {
    padding: 20,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#123B63',
  },

  subtitle: {
    fontSize: 17,
    color: '#444444',
    marginTop: 8,
    marginBottom: 22,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D6E2EF',
    elevation: 2,
  },

  cardPressed: {
    opacity: 0.75,
  },

  icon: {
    fontSize: 35,
    marginRight: 15,
  },

  cardText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123B63',
  },

  description: {
    fontSize: 13,
    color: '#555555',
    marginTop: 5,
  },

  arrow: {
    fontSize: 28,
    color: '#123B63',
    marginLeft: 8,
  },

  infoCard: {
    backgroundColor: '#DCEBFA',
    padding: 18,
    borderRadius: 15,
    marginTop: 10,
  },

  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#123B63',
    marginBottom: 8,
  },

  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#333333',
  },

  footer: {
    textAlign: 'center',
    color: '#123B63',
    marginTop: 25,
    marginBottom: 30,
    fontSize: 14,
  },
});