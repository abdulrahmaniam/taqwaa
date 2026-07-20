import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

type ToastType = 'success' | 'error' | 'info';

type ToastState = {
  message: string;
  type: ToastType;
  visible: boolean;
};

type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

function ToastView({ state }: { state: ToastState }): React.JSX.Element | null {
  const translateY = useRef(new Animated.Value(80)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const styles = StyleSheet.create({
    overlay: {
      position: 'absolute',
      left: 16,
      right: 16,
      bottom: 24,
    },
    container: {
      borderRadius: 10,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      shadowColor: '#000000',
      shadowOpacity: 0.24,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
      elevation: 5,
    },
    leftBorder: {
      width: 3,
      alignSelf: 'stretch',
      borderRadius: 4,
      marginRight: 10,
    },
    icon: {
      fontSize: 14,
      marginRight: 8,
    },
    message: {
      flex: 1,
      fontSize: 13,
      lineHeight: 18,
    },
  });

  React.useEffect(() => {
    if (!state.visible) return;

    Animated.sequence([
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(2500),
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 80,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [opacity, state.visible, translateY, state.message]);

  if (!state.visible) return null;

  const icon = state.type === 'success' ? '✅' : state.type === 'error' ? '❌' : '🌙';

  return (
    <Animated.View style={[styles.container, { backgroundColor: '#0f0f0f', opacity, transform: [{ translateY }] }]}>
      <View style={[styles.leftBorder, { backgroundColor: '#2d6a4f' }]} />
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.message, { color: '#f0e6c8' }]}>{state.message}</Text>
    </Animated.View>
  );
}

export function TaqwaToastProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [state, setState] = useState<ToastState>({
    message: '',
    type: 'info',
    visible: false,
  });

  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    setState({ message, type, visible: true });
    hideTimeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: 24 }}>
        <ToastView state={state} />
      </View>
    </ToastContext.Provider>
  );
}

export function useTaqwaToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useTaqwaToast must be used within TaqwaToastProvider');
  }
  return ctx;
}

