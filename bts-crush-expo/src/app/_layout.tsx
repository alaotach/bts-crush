import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProfileProvider } from '../encore/profile';

export default function Layout() {
  const [ready, error] = useFonts({
    Display: Fredoka_700Bold,
    Body: Nunito_800ExtraBold,
    ...Ionicons.font,
  });
  if (!ready && !error) return null;
  return (
    <ProfileProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: '#eadff6' },
        }}
      />
    </ProfileProvider>
  );
}
