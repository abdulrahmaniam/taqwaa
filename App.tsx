import React, { useEffect } from 'react';
import RootNavigator from './src/navigation/RootNavigator';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TaqwaToastProvider } from './src/components/TaqwaToast';
import { ThemeProvider } from './src/theme/ThemeContext';

export default function App(): React.JSX.Element {
  useEffect(() => {
    Ionicons.loadFont?.();
  }, []);

  return (
    <ThemeProvider>
      <TaqwaToastProvider>
        <RootNavigator />
      </TaqwaToastProvider>
    </ThemeProvider>
  );
}
