import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  CameraView,
  useCameraPermissions,
} from 'expo-camera';

import * as FileSystem from 'expo-file-system/legacy';
import * as Speech from 'expo-speech';

const API_URL = 'http://10.128.116.181:8000/analyze';

export default function VisualAssistance() {
  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const takePhoto = async () => {
    try {
      if (!cameraRef.current) return;

      setCapturing(true);
      setResult(null);
      setErrorMessage('');

      const photo = await cameraRef.current.takePictureAsync();

      if (!photo?.uri) {
        throw new Error('Photo capture failed');
      }

      setPhotoUri(photo.uri);

      const response = await FileSystem.uploadAsync(
        API_URL,
        photo.uri,
        {
          fieldName: 'file',
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          mimeType: 'image/jpeg',
        }
      );

      const data = JSON.parse(response.body);

      if (response.status < 200 || response.status >= 300) {
        throw new Error(data.detail || 'AI analysis failed');
      }

      setResult(data);

      Speech.speak(
        data.description || 'Analysis completed.',
        { language: 'en' }
      );

    } catch (error: any) {
      setErrorMessage(
        error.message || 'Unable to connect to AI server.'
      );

      Speech.speak('Unable to analyze the image.');

    } finally {
      setCapturing(false);
    }
  };

  const retakePhoto = () => {
    setPhotoUri(null);
    setResult(null);
    setErrorMessage('');
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>
          Camera Permission Required
        </Text>

        <Pressable
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>
            Allow Camera
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>
        Visual Assistance
      </Text>

      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={styles.camera}
          resizeMode="cover"
        />
      ) : (
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        />
      )}

      {!photoUri ? (
        <Pressable
          style={styles.button}
          onPress={takePhoto}
          disabled={capturing}
        >
          <Text style={styles.buttonText}>
            Capture & Analyze
          </Text>
        </Pressable>
      ) : (
        <>
          {capturing && (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#123B63" />
              <Text style={styles.message}>
                AI is analyzing your photo...
              </Text>
            </View>
          )}

          {result && (
            <View style={styles.resultBox}>
              <Text style={styles.resultHeading}>
                AI Analysis Result
              </Text>

              <Text style={styles.message}>
                {result.description}
              </Text>

              <Text style={styles.message}>
                Total Objects: {result.total_objects}
              </Text>

              {result.detections?.map(
                (item: any, index: number) => (
                  <Text key={index} style={styles.objectText}>
                    {item.object} - {item.confidence}%
                  </Text>
                )
              )}
            </View>
          )}

          {!!errorMessage && (
            <Text style={styles.error}>
              {errorMessage}
            </Text>
          )}

          <Pressable
            style={styles.button}
            onPress={retakePhoto}
            disabled={capturing}
          >
            <Text style={styles.buttonText}>
              Retake Photo
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F2F6FC',
    justifyContent: 'center',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#123B63',
    marginBottom: 20,
  },

  camera: {
    height: 400,
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
  },

  button: {
    backgroundColor: '#123B63',
    padding: 18,
    borderRadius: 12,
    marginTop: 20,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  message: {
    fontSize: 16,
    color: '#123B63',
    marginTop: 12,
  },

  loading: {
    alignItems: 'center',
    marginTop: 20,
  },

  resultBox: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },

  resultHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#123B63',
  },

  objectText: {
    fontSize: 16,
    color: '#123B63',
    marginTop: 8,
  },

  error: {
    color: 'red',
    fontSize: 16,
    marginTop: 15,
  },
});