import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import * as Speech from 'expo-speech';

import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

const API_URL = 'http://10.143.64.181:8000';

export default function VoiceAssistance() {
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState('hi-IN');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(
    'Hello! Welcome to AccessAble. Press the microphone and speak.'
  );
  const [status, setStatus] = useState('Ready');
  const [loading, setLoading] = useState(false);

  const sendQuestionToBackend = async (text: string) => {
    try {
      setLoading(true);
      setStatus('Getting response...');

      const response = await fetch(
        `${API_URL}/voice-assistant`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: text,
            language: language,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Backend request failed.');
      }

      const data = await response.json();

      if (data.success) {
        setAnswer(data.answer);

        Speech.speak(data.answer, {
          language: language,
          rate: 0.9,
        });
      } else {
        setAnswer('Unable to get an answer.');
      }

      setStatus('Ready');
    } catch (error) {
      console.log('Voice assistant error:', error);
      setAnswer(
        'Backend connection failed. Please check your connection.'
      );
      setStatus('Connection error');
    } finally {
      setLoading(false);
    }
  };

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
    setStatus('Listening...');
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    setStatus('Ready');
  });

  useSpeechRecognitionEvent('result', (event) => {
    const spokenText = event.results[0]?.transcript;

    if (event.isFinal && spokenText) {
      setQuestion(spokenText);
      sendQuestionToBackend(spokenText);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    setStatus(`Error: ${event.error}`);
  });

  const startListening = async () => {
    try {
      const permission =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow microphone permission.'
        );
        return;
      }

      Speech.stop();

      ExpoSpeechRecognitionModule.start({
        lang: language,
        interimResults: true,
        continuous: false,
      });
    } catch (error) {
      console.log(error);
      setStatus('Unable to start microphone');
    }
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule.stop();
  };

  const speakAgain = () => {
    Speech.speak(answer, {
      language: language,
      rate: 0.9,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>AccessAble</Text>

      <Text style={styles.subtitle}>
        Voice Assistant
      </Text>

      <View style={styles.circle}>
        <Text style={styles.mic}>🎙️</Text>
      </View>

      <Text style={styles.status}>{status}</Text>

      <Text style={styles.label}>Select Language</Text>

      <View style={styles.languageRow}>
        <Pressable
          style={[
            styles.languageButton,
            language === 'hi-IN' && styles.selected,
          ]}
          onPress={() => setLanguage('hi-IN')}
          disabled={listening || loading}
        >
          <Text style={styles.buttonText}>हिन्दी</Text>
        </Pressable>

        <Pressable
          style={[
            styles.languageButton,
            language === 'en-IN' && styles.selected,
          ]}
          onPress={() => setLanguage('en-IN')}
          disabled={listening || loading}
        >
          <Text style={styles.buttonText}>English</Text>
        </Pressable>
      </View>

      <Pressable
        style={[
          styles.micButton,
          listening && styles.stopButton,
        ]}
        onPress={listening ? stopListening : startListening}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {listening ? 'Stop Listening' : 'Start Speaking'}
        </Text>
      </Pressable>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#1769AA"
          style={{ marginTop: 18 }}
        />
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Speech</Text>

        <Text style={styles.content}>
          {question || 'Your spoken words will appear here.'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Assistant Response
        </Text>

        <Text style={styles.content}>{answer}</Text>

        <Pressable
          style={styles.speakButton}
          onPress={speakAgain}
        >
          <Text style={styles.buttonText}>
            🔊 Speak Again
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F3F7FF',
    padding: 22,
    alignItems: 'center',
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#174A8B',
    marginTop: 25,
  },
  subtitle: {
    fontSize: 17,
    color: '#555',
    marginTop: 6,
  },
  circle: {
    width: 125,
    height: 125,
    borderRadius: 65,
    backgroundColor: '#DCEBFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 25,
  },
  mic: {
    fontSize: 55,
  },
  status: {
    fontSize: 16,
    color: '#174A8B',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  languageRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  languageButton: {
    backgroundColor: '#7895B8',
    padding: 14,
    borderRadius: 10,
    minWidth: 110,
    alignItems: 'center',
  },
  selected: {
    backgroundColor: '#174A8B',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  micButton: {
    backgroundColor: '#1769AA',
    padding: 17,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#B83232',
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginTop: 22,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#174A8B',
    marginBottom: 12,
  },
  content: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  speakButton: {
    backgroundColor: '#16845B',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
});