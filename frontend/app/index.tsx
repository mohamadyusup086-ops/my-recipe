import { Redirect } from 'expo-router';
import { useAppSelector } from '../src/store';

export default function Index() {
  const token = useAppSelector((state) => state.auth.token);
  return <Redirect href={token ? '/(private)/(tabs)' : '/(auth)/login'} />;
}
