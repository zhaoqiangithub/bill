import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Mail, Lock, User, ArrowLeft } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuthStore } from '@/store/useAuthStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AuthMode = 'login' | 'register' | 'forgot-password' | 'email-verification';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const {
    login,
    register,
    resetPassword,
    resendVerification,
    checkEmailVerification,
    isLoading,
    needsEmailVerification,
  } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (needsEmailVerification) {
      setMode('email-verification');
    }
  }, [needsEmailVerification]);

  const handleSubmit = async () => {
    if (isLoading) return;

    if (!formData.email || !formData.password) {
      Alert.alert('错误', '请输入邮箱和密码');
      return;
    }

    if (mode === 'register') {
      if (!formData.name) {
        Alert.alert('错误', '请输入姓名');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        Alert.alert('错误', '两次输入的密码不一致');
        return;
      }
    }

    try {
      if (mode === 'login') {
        await login(formData.email, formData.password);
        Alert.alert('成功', '登录成功');
        router.replace('/');
      } else if (mode === 'register') {
        const result = await register(formData.name, formData.email, formData.password);
        if (result.needsVerification) {
          Alert.alert(
            '验证邮件已发送',
            '请查看您的邮箱并点击验证链接来激活账户',
            [{ text: '确定', onPress: () => setMode('email-verification') }]
          );
        } else {
          Alert.alert(
            '注册成功！',
            '正在自动登录，请稍候...',
            [{ text: '确定', onPress: () => router.replace('/') }]
          );
        }
      } else if (mode === 'forgot-password') {
        await resetPassword(formData.email);
        Alert.alert(
          '重置邮件已发送',
          '请查看您的邮箱并按照说明重置密码',
          [{ text: '确定', onPress: () => setMode('login') }]
        );
      } else if (mode === 'email-verification') {
        const confirmed = await checkEmailVerification();
        if (confirmed) {
          Alert.alert('成功', '邮箱验证成功！', [
            { text: '确定', onPress: () => router.replace('/') },
          ]);
        } else {
          Alert.alert(
            '邮箱验证',
            '请检查您的邮箱并点击验证链接来激活账户。\n\n如果您已经点击了验证链接，请稍等片刻后重试，或重新发送验证邮件。',
            [
              { text: '重新发送', onPress: () => handleResendVerification() },
              { text: '重试', onPress: () => handleSubmit() },
            ]
          );
        }
      }
    } catch (error: any) {
      Alert.alert('错误', error.message || '操作失败，请重试');
    }
  };

  const handleResendVerification = async () => {
    if (isLoading) return;

    try {
      await resendVerification(formData.email);
      Alert.alert('成功', '验证邮件已重新发送');
    } catch (error: any) {
      Alert.alert('错误', error.message || '发送失败，请重试');
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  const styles = getStyles(colorScheme ?? 'light');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.content}>
          {mode !== 'email-verification' && (
            <View style={styles.header}>
              <Text style={styles.logo}>💰</Text>
              <ThemedText style={styles.title}>账单管家</ThemedText>
              <ThemedText style={styles.subtitle}>
                {mode === 'login' && '欢迎回来！'}
                {mode === 'register' && '创建账户'}
                {mode === 'forgot-password' && '重置密码'}
              </ThemedText>
            </View>
          )}

          <View style={styles.form}>
            {mode === 'email-verification' ? (
              <View style={styles.verificationContainer}>
                <View style={styles.iconWrapper}>
                  <Mail size={48} color={Colors.light.tint} />
                </View>
                <ThemedText style={styles.verificationTitle}>验证您的邮箱</ThemedText>
                <ThemedText style={styles.verificationText}>
                  我们已向 {formData.email || '您的邮箱'} 发送了验证链接
                </ThemedText>
                <ThemedText style={styles.verificationText}>
                  请查看邮箱并点击验证链接来激活您的账户
                </ThemedText>
              </View>
            ) : (
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>邮箱</ThemedText>
                <View style={styles.inputContainer}>
                  <Mail size={20} color="#adb5bd" />
                  <TextInput
                    style={styles.input}
                    placeholder="请输入您的邮箱"
                    placeholderTextColor="#adb5bd"
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    editable={!isLoading}
                  />
                </View>
              </View>
            )}

            {mode === 'register' && (
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>姓名</ThemedText>
                <View style={styles.inputContainer}>
                  <User size={20} color="#adb5bd" />
                  <TextInput
                    style={styles.input}
                    placeholder="请输入您的姓名"
                    placeholderTextColor="#adb5bd"
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    autoCapitalize="words"
                    editable={!isLoading}
                  />
                </View>
              </View>
            )}

            {(mode === 'register' || mode === 'login') && (
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>密码</ThemedText>
                <View style={styles.inputContainer}>
                  <Lock size={20} color="#adb5bd" />
                  <TextInput
                    style={styles.input}
                    placeholder="请输入密码"
                    placeholderTextColor="#adb5bd"
                    value={formData.password}
                    onChangeText={(text) => setFormData({ ...formData, password: text })}
                    secureTextEntry
                    editable={!isLoading}
                  />
                </View>
              </View>
            )}

            {mode === 'register' && (
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>确认密码</ThemedText>
                <View style={styles.inputContainer}>
                  <Lock size={20} color="#adb5bd" />
                  <TextInput
                    style={styles.input}
                    placeholder="请再次输入密码"
                    placeholderTextColor="#adb5bd"
                    value={formData.confirmPassword}
                    onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                    secureTextEntry
                    editable={!isLoading}
                  />
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {mode === 'login' && '登录'}
                  {mode === 'register' && '注册'}
                  {mode === 'forgot-password' && '发送重置邮件'}
                  {mode === 'email-verification' && '检查验证状态'}
                </Text>
              )}
            </TouchableOpacity>

            {mode === 'email-verification' && (
              <TouchableOpacity
                style={styles.resendButton}
                onPress={handleResendVerification}
                disabled={isLoading}
              >
                <ThemedText style={styles.resendText}>
                  {isLoading ? '发送中...' : '重新发送验证邮件'}
                </ThemedText>
              </TouchableOpacity>
            )}

            {mode === 'login' && (
              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={() => switchMode('forgot-password')}
                disabled={isLoading}
              >
                <ThemedText style={styles.forgotPasswordText}>忘记密码？</ThemedText>
              </TouchableOpacity>
            )}

            {mode === 'register' && (
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => switchMode('login')}
                disabled={isLoading}
              >
                <ThemedText style={styles.toggleText}>已有账户？点击登录</ThemedText>
              </TouchableOpacity>
            )}

            {(mode === 'login' || mode === 'forgot-password') && (
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => switchMode('register')}
                disabled={isLoading}
              >
                <ThemedText style={styles.toggleText}>还没有账户？点击注册</ThemedText>
              </TouchableOpacity>
            )}

            {(mode === 'forgot-password' || mode === 'email-verification') && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => switchMode('login')}
                disabled={isLoading}
              >
                <ArrowLeft size={20} color={Colors.light.tint} />
                <ThemedText style={styles.backButtonText}>返回登录</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getStyles = (colorScheme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#868e96',
  },
  form: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  verificationContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colorScheme === 'dark' ? '#2d3748' : '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  verificationTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  verificationText: {
    fontSize: 16,
    color: '#868e96',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colorScheme === 'dark' ? '#2d3748' : '#f1f3f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: colorScheme === 'dark' ? '#fff' : '#000',
  },
  submitButton: {
    backgroundColor: Colors.light.tint,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
    padding: 12,
  },
  resendText: {
    fontSize: 14,
    color: Colors.light.tint,
    textDecorationLine: 'underline',
  },
  forgotPasswordButton: {
    marginTop: 12,
    alignItems: 'center',
    padding: 12,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: Colors.light.tint,
  },
  toggleButton: {
    marginTop: 20,
    alignItems: 'center',
    padding: 12,
  },
  toggleText: {
    fontSize: 14,
    color: Colors.light.tint,
  },
  backButton: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 8,
  },
  backButtonText: {
    fontSize: 14,
    color: Colors.light.tint,
  },
});
