import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LanguagePickerScreen } from '../screens/auth/LanguagePickerScreen';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { SignInScreen } from '../screens/auth/SignInScreen';
import { SignUpScreen } from '../screens/auth/SignUpScreen';
import { PasswordResetScreen } from '../screens/auth/PasswordResetScreen';

const Stack = createNativeStackNavigator();

export function AuthFlow() {
  return (
    <Stack.Navigator
      initialRouteName="Language"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      <Stack.Screen name="Language">
        {({ navigation }) => (
          <LanguagePickerScreen onContinue={() => navigation.navigate('Splash')} />
        )}
      </Stack.Screen>

      <Stack.Screen name="Splash">
        {({ navigation }) => (
          <SplashScreen
            onGetStarted={() => navigation.navigate('Onboarding')}
            onSignIn={() => navigation.navigate('SignIn')}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="Onboarding">
        {({ navigation }) => (
          <OnboardingScreen onDone={() => navigation.navigate('SignUp')} />
        )}
      </Stack.Screen>

      <Stack.Screen name="SignIn">
        {({ navigation }) => (
          <SignInScreen
            onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Splash'))}
            onSwitchToSignUp={() => navigation.navigate('SignUp')}
            onForgotPassword={(email) => navigation.navigate('PasswordReset', { email })}
            onSubmit={() => {}}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="SignUp">
        {({ navigation }) => (
          <SignUpScreen
            onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Splash'))}
            onSwitchToSignIn={() => navigation.navigate('SignIn')}
            onSubmit={() => {}}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="PasswordReset">
        {({ navigation, route }) => {
          const email = (route.params as { email?: string } | undefined)?.email;
          return (
            <PasswordResetScreen
              initialEmail={email ?? ''}
              onBack={() => navigation.goBack()}
            />
          );
        }}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
