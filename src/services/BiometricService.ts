import ReactNativeBiometrics from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics({
  allowDeviceCredentials: false,
});

/**
 * Check if biometrics (fingerprint, face recognition) are available on the device
 * @returns Promise<boolean> - true if biometrics are available, false otherwise
 */
export const checkBiometricAvailable = async (): Promise<boolean> => {
  try {
    const { available, biometryType } = await rnBiometrics.isSensorAvailable();
    return available;
  } catch (error) {
    console.error('Error checking biometric availability:', error);
    return false;
  }
};

/**
 * Authenticate the user with biometrics (fingerprint or face recognition)
 * @param reason - The reason to display to the user (e.g., "Verify your identity")
 * @returns Promise<boolean> - true if authentication succeeds, false otherwise
 */
export const authenticateWithBiometrics = async (reason: string): Promise<boolean> => {
  try {
    const available = await checkBiometricAvailable();
    if (!available) {
      console.warn('Biometrics not available on this device');
      return false;
    }

    const { success } = await rnBiometrics.simplePrompt({
      promptMessage: reason,
      fallbackPromptMessage: 'Use your biometric to authenticate',
    });

    return success;
  } catch (error) {
    console.error('Biometric authentication error:', error);
    return false;
  }
};
