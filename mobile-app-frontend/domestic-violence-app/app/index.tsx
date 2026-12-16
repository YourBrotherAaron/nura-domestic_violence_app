// The app opens on the Nura design (app/nura).
import { Redirect, type Href } from 'expo-router';

export default function Index() {
  return <Redirect href={'/nura' as Href} />;
}
