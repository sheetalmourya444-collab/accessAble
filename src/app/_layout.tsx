import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#123B63',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerBackTitle: 'Back',
        contentStyle: {
          backgroundColor: '#F2F6FC',
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'AccessAble',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="visual-assistance"
        options={{
          title: 'Visual Assistance',
        }}
      />

      <Stack.Screen
        name="explore"
        options={{
          title: 'Accessible Places',
        }}
      />

      <Stack.Screen
        name="voice-assistance"
        options={{
          title: 'Voice Assistant',
        }}
      />

      <Stack.Screen
        name="smart-navigation"
        options={{
          title: 'Smart Navigation',
        }}
      />
    </Stack>
  );
}