import { useRouter } from 'expo-router';

import WelcomeScreen from '../../components/WelcomeScreen';
import { useApp } from '../../context/appcontext';

export default function IndexScreen() {
  const router = useRouter();
  const { setConsent, setHasSeenWelcome } = useApp();

  const handleEnter = () => {
    setConsent(true);
    setHasSeenWelcome();
    router.replace('/onboarding/age' as never);
  };

  return <WelcomeScreen onEnter={handleEnter} />;
}
