import { useRef, useState } from 'react';
import { ActivityIndicator, View, Text, TextInput, Pressable, StyleSheet, Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/authContext';

const Login = () => {
  const { isCheckingSession, session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errormsg, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [signinForm, setsigninForm] = useState(true);
  const errorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function handleLogin() {
    setError(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      showError('Please fill out email field');
      return;
    }

    if (!trimmedEmail.includes('@')) {
      showError('Please check email format');
      return;
    }

    if (!password) {
      showError('Please fill out password field');
      return;
    }

    try {
      setIsLoading(true);

      const authAction = signinForm
        ? supabase.auth.signInWithPassword({ email: trimmedEmail, password })
        : supabase.auth.signUp({ email: trimmedEmail, password });

      const { error } = await authAction;

      if (error) {
        showError(error.message);
        return;
      }

      setEmail('');
      setPassword('');
    } catch (error) {
      showError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function showError(message: string) {
    setError(message);

    if (errorTimer.current) {
      clearTimeout(errorTimer.current);
    }

    errorTimer.current = setTimeout(() => {
      setError(null);
    }, 3000);
  }

  if (isCheckingSession) {
    return (
      <View style={style.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (session) {
    return <Redirect href="/(app)/home" />;
  }

  return (
    <View style={style.container}>
      <View style={style.logonContainer}>
        <Text style={style.title}>{signinForm ? 'Login' : 'Sign Up'}</Text>

        <TextInput style={style.input} placeholder="Email" value={email} onChangeText={setEmail} />
        <TextInput style={style.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

        <Pressable style={[style.button, isLoading && style.buttonDisabled]} onPress={handleLogin} disabled={isLoading}>
          <Text style={style.buttonText}>
            {isLoading ? (signinForm ? 'Signing in...' : 'Signing up...') : (signinForm ? 'Sign in' : 'Sign up')}
          </Text>
        </Pressable>

        <View style={style.errorSlot}>
          <Text style={[style.errorText, !errormsg && style.hiddenText]}>{errormsg || ' '}</Text>
        </View>

        <Pressable onPress={() => setsigninForm(!signinForm)}>
          <Text style={style.switchText}>
            {signinForm ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    backgroundColor: '#f5f7fb',
  },
  logonContainer: {
    width: '90%',
    maxWidth: 400,
    minHeight: 400,
    padding: 24,
    backgroundColor: Platform.OS === 'web' ? '#ffffff' : '#ffffff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  title: {
    color: '#14213d',
    fontSize: 28,
    fontWeight: '800',
  },
  input: {
    width: '80%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#b9c8d8',
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  button: {
    backgroundColor: '#1f6feb',
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  errorSlot: {
    minHeight: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#b42318',
    textAlign: 'center',
  },
  hiddenText: {
    opacity: 0,
  },
  switchText: {
    color: '#1f6feb',
    fontWeight: '700',
  },
});

export default Login;
