// ================================
// FIXED VERSION - app/home.tsx
// ================================

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';

import { EmailComposeModal } from '../src/components/EmailComposeModal';
import { NavBar } from '../src/components/NavBar';
import { useTheme } from '../src/theme/ThemeContext';

import About from './about';
import Contact from './contact';
import Experience from './experience';
import Projects from './projects';
import Skills from './skills';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TYPING_ROLES = [
  'Full Stack Developer',
  'React Native Developer',
  'Frontend Developer',
];

const getResponsiveValue = (
  mobile: number,
  tablet: number,
  desktop: number,
  currentWidth: number
) => {
  if (currentWidth < 768) return mobile;
  if (currentWidth < 1024) return tablet;
  return desktop;
};

const HIRE_ME_EMAIL = 'gk17kishor@gmail.com';

const HIRE_ME_SUBJECT = 'Job Opportunity for Kishor Gopal';

const HIRE_ME_BODY = `Hi Kishor Gopal,

I came across your portfolio and I'm impressed by your work.

We have an exciting opportunity that aligns well with your skill set.

Looking forward to hearing from you!

Best regards`;

async function downloadResume() {
  if (Platform.OS === 'web') {
    try {
      const pdfAsset = require('../assets/pdf/resume.pdf');

      const pdfUrl =
        typeof pdfAsset === 'string'
          ? pdfAsset
          : pdfAsset?.uri ?? pdfAsset?.default;

      const response = await fetch(pdfUrl);

      const blob = await response.blob();

      const objectUrl = URL.createObjectURL(blob);

      const anchor = document.createElement('a');

      anchor.href = objectUrl;

      anchor.download = 'Resume.pdf';

      document.body.appendChild(anchor);

      anchor.click();

      document.body.removeChild(anchor);

      setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Download failed');
    }

    return;
  }

  try {
    const { Asset } = await import('expo-asset');

    const FileSystem = await import('expo-file-system/legacy');

    const Sharing = await import('expo-sharing');

    const [asset] = await Asset.loadAsync(
      require('../assets/pdf/resume.pdf')
    );

    if (!asset.localUri) {
      throw new Error('Resume file missing');
    }

    const destUri =
      FileSystem.documentDirectory + 'Resume.pdf';

    const fileInfo = await FileSystem.getInfoAsync(destUri);

    if (fileInfo.exists) {
      await FileSystem.deleteAsync(destUri, {
        idempotent: true,
      });
    }

    await FileSystem.copyAsync({
      from: asset.localUri,
      to: destUri,
    });

    const canShare = await Sharing.isAvailableAsync();

    if (canShare) {
      await Sharing.shareAsync(destUri);
    } else {
      Alert.alert('Saved', destUri);
    }
  } catch (err: any) {
    Alert.alert(
      'Download Error',
      err?.message || 'Something went wrong'
    );
  }
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();

  const { colors, isDark, toggleTheme } = useTheme();

  const [typedText, setTypedText] = useState('');

  const [roleIndex, setRoleIndex] = useState(1);

  const [isDeleting, setIsDeleting] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);

  const [hireMeModal, setHireMeModal] = useState(false);

  const typingTimer = useRef<any>(null);

  const scrollRef = useRef<ScrollView>(null);

  const isMobile = width < 768;

  const profileScale = useSharedValue(0);

  const floatY = useSharedValue(0);

  const glowOpacity = useSharedValue(0.5);

  useEffect(() => {
    profileScale.value = withSpring(1);

    floatY.value = withRepeat(
      withSequence(
        withTiming(-10, {
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(0, {
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );

    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);


useEffect(() => {
  if (!Array.isArray(TYPING_ROLES)) {
    return;
  }

  if (TYPING_ROLES.length === 0) {
    return;
  }

  const safeIndex =
    roleIndex >= TYPING_ROLES.length
      ? 0
      : roleIndex;

  const currentRole =
    TYPING_ROLES[safeIndex] || 'Developer';

  typingTimer.current = setTimeout(() => {
    if (!isDeleting) {
      if (typedText.length < currentRole.length) {
        setTypedText(
          currentRole.slice(
            0,
            typedText.length + 1
          )
        );
      } else {
        setTimeout(() => {
          setIsDeleting(true);
        }, 1500);
      }
    } else {
      if (typedText.length > 0) {
        setTypedText(
          typedText.slice(0, -1)
        );
      } else {
        setIsDeleting(false);

        setRoleIndex((prev) => {
          return (
            (prev + 1) %
            TYPING_ROLES.length
          );
        });
      }
    }
  }, isDeleting ? 50 : 100);

  return () => {
    if (typingTimer.current) {
      clearTimeout(typingTimer.current);
    }
  };
}, [typedText, isDeleting, roleIndex]);

  const profileStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: profileScale.value },
      { translateY: floatY.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const responsiveStyles = {
    nameFontSize: getResponsiveValue(
      24,
      32,
      42,
      width
    ),

    roleFontSize: getResponsiveValue(
      16,
      20,
      26,
      width
    ),

    profileSize: getResponsiveValue(
      120,
      140,
      180,
      width
    ),
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
        },
      ]}
    >
      <StatusBar
        barStyle={
          isDark
            ? 'light-content'
            : 'dark-content'
        }
      />

      <LinearGradient
        colors={
          isDark
            ? ['#0D0D0D', '#1A0A2E']
            : ['#F5F5F7', '#EEE8FF']
        }
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Animated.View
            style={[
              styles.profileWrapper,
              profileStyle,
            ]}
          >
            <Animated.View
              style={[
                styles.glowRing,
                glowStyle,
              ]}
            />

            <LinearGradient
              colors={['#7F5AF0', '#2CB67D']}
              style={[
                styles.profileBorder,
                {
                  width:
                    responsiveStyles.profileSize,
                  height:
                    responsiveStyles.profileSize,
                  borderRadius:
                    responsiveStyles.profileSize /
                    2,
                },
              ]}
            >
              <View style={styles.profileInner}>
                <Text
                  style={[
                    styles.profileText,
                    {
                      color: colors.accent,
                    },
                  ]}
                >
                  KB
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          <Text
            style={[
              styles.name,
              {
                color: colors.text,
                fontSize:
                  responsiveStyles.nameFontSize,
              },
            ]}
          >
            KISHOR
          </Text>

          <Text
            style={[
              styles.role,
              {
                color: colors.accent,
                fontSize:
                  responsiveStyles.roleFontSize,
              },
            ]}
          >
            {typedText}
          </Text>

          <Text
            style={[
              styles.tagline,
              {
                color: colors.textSecondary,
              },
            ]}
          >
            Building modern scalable apps
          </Text>

          <Pressable
            style={styles.downloadBtn}
            onPress={downloadResume}
          >
            <LinearGradient
              colors={['#7F5AF0', '#5E3AC9']}
              style={styles.downloadGradient}
            >
              {isDownloading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.downloadText}>
                  Download Resume
                </Text>
              )}
            </LinearGradient>
          </Pressable>

          <Pressable
            style={styles.contactBtn}
            onPress={() =>
              setHireMeModal(true)
            }
          >
            <Text style={styles.contactText}>
              Contact Me
            </Text>
          </Pressable>
        </View>

        <About />

        <Skills />

        <Projects />

        <Experience />

        <Contact />

        <NavBar />
      </ScrollView>

      <EmailComposeModal
        visible={hireMeModal}
        onClose={() =>
          setHireMeModal(false)
        }
        toEmail={HIRE_ME_EMAIL}
        defaultSubject={HIRE_ME_SUBJECT}
        defaultBody={HIRE_ME_BODY}
        accentColor="#7F5AF0"
        modalTitle="Hire Me"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scroll: {
    paddingBottom: 100,
  },

  hero: {
    minHeight: SCREEN_WIDTH < 768 ? 600 : 800,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 20,
  },

  profileWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  glowRing: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(127,90,240,0.25)',
  },

  profileBorder: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    fontSize: 48,
    fontWeight: '900',
  },

  name: {
    fontWeight: '900',
    letterSpacing: 2,
  },

  role: {
    fontWeight: '700',
  },

  tagline: {
    fontSize: 16,
    textAlign: 'center',
  },

  downloadBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 20,
  },

  downloadGradient: {
    paddingHorizontal: 32,
    paddingVertical: 16,
  },

  downloadText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 16,
  },

  contactBtn: {
    borderWidth: 2,
    borderColor: '#7F5AF0',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
  },

  contactText: {
    color: '#7F5AF0',
    fontWeight: '700',
    fontSize: 16,
  },
});