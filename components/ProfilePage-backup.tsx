import React, { useState, useEffect }   const [profile, setProfile] = useState<UserProfile>({
    displayName: '',
    bio: '',
    avatarColor: '#8B5CF6',
    avatarUrl: null,
    preferredSubjects: [],
    notificationsEnabled: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);ct';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Theme } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import * as ImagePicker from 'expo-image-picker';

interface ProfilePageProps {
  visible: boolean;
  onClose: () => void;
}

interface UserProfile {
  displayName: string;
  bio: string;
  avatarColor: string;
  avatarUrl: string | null;
  preferredSubjects: string[];
  notificationsEnabled: boolean;
}

export default function ProfilePage({ visible, onClose }: ProfilePageProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [profile, setProfile] = useState<UserProfile>({
    displayName: '',
    bio: '',
    avatarColor: '#8B5CF6',
    preferredSubjects: [],
    notificationsEnabled: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const colors = isDark ? Colors.dark : Colors.light;

  const avatarColors = [
    '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', 
    '#EF4444', '#EC4899', '#6366F1', '#14B8A6'
  ];

  const subjects = ['Science', 'Math', 'History', 'English'];

  useEffect(() => {
    if (visible && user) {
      loadProfile();
    }
  }, [visible, user]);

  const loadProfile = async () => {
    if (!user) return;
    
    try {
      const docRef = doc(db, 'userProfiles', user.uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfile);
      } else {
        // Set default name from email
        const defaultName = user.email?.split('@')[0] || 'User';
        setProfile(prev => ({ ...prev, displayName: defaultName }));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const docRef = doc(db, 'userProfiles', user.uid);
      await setDoc(docRef, profile, { merge: true });
      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
      console.error('Error saving profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              onClose();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  const toggleSubject = (subject: string) => {
    setProfile(prev => ({
      ...prev,
      preferredSubjects: prev.preferredSubjects.includes(subject)
        ? prev.preferredSubjects.filter(s => s !== subject)
        : [...prev.preferredSubjects, subject],
    }));
  };

  if (!user) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <LinearGradient
          colors={isDark 
            ? ['#1F2937', '#111827'] 
            : ['#FFFFFF', '#F8F9FA']
          }
          style={styles.gradient}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={[styles.closeButtonText, { color: colors.text }]}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
            <TouchableOpacity 
              onPress={() => isEditing ? saveProfile() : setIsEditing(true)}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>
                {isEditing ? 'Save' : 'Edit'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <LinearGradient
                colors={[profile.avatarColor, profile.avatarColor + 'CC']}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {profile.displayName.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
              
              {isEditing && (
                <View style={styles.colorPicker}>
                  <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                    Avatar Color
                  </Text>
                  <View style={styles.colorGrid}>
                    {avatarColors.map(color => (
                      <TouchableOpacity
                        key={color}
                        style={[
                          styles.colorOption,
                          { backgroundColor: color },
                          profile.avatarColor === color && styles.selectedColor
                        ]}
                        onPress={() => setProfile(prev => ({ ...prev, avatarColor: color }))}
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* Profile Information */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Personal Information
              </Text>
              
              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                  Display Name
                </Text>
                {isEditing ? (
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.background, 
                      color: colors.text,
                      borderColor: colors.border 
                    }]}
                    value={profile.displayName}
                    onChangeText={(text) => setProfile(prev => ({ ...prev, displayName: text }))}
                    placeholder="Enter your name"
                    placeholderTextColor={colors.textSecondary}
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.text }]}>
                    {profile.displayName || 'Not set'}
                  </Text>
                )}
              </View>

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Email</Text>
                <Text style={[styles.fieldValue, { color: colors.text }]}>
                  {user.email}
                </Text>
              </View>

              <View style={styles.field}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Bio</Text>
                {isEditing ? (
                  <TextInput
                    style={[styles.input, styles.bioInput, { 
                      backgroundColor: colors.background, 
                      color: colors.text,
                      borderColor: colors.border 
                    }]}
                    value={profile.bio}
                    onChangeText={(text) => setProfile(prev => ({ ...prev, bio: text }))}
                    placeholder="Tell us about yourself"
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    numberOfLines={3}
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.text }]}>
                    {profile.bio || 'No bio yet'}
                  </Text>
                )}
              </View>
            </View>

            {/* Preferred Subjects */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Preferred Subjects
              </Text>
              <View style={styles.subjectsGrid}>
                {subjects.map(subject => (
                  <TouchableOpacity
                    key={subject}
                    style={[
                      styles.subjectChip,
                      { 
                        backgroundColor: profile.preferredSubjects.includes(subject)
                          ? colors.primary + '20'
                          : colors.background,
                        borderColor: profile.preferredSubjects.includes(subject)
                          ? colors.primary
                          : colors.border
                      }
                    ]}
                    onPress={() => isEditing && toggleSubject(subject)}
                    disabled={!isEditing}
                  >
                    <Text style={[
                      styles.subjectChipText,
                      { 
                        color: profile.preferredSubjects.includes(subject)
                          ? colors.primary
                          : colors.textSecondary
                      }
                    ]}>
                      {subject}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Settings */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>
              
              <TouchableOpacity 
                style={styles.settingRow}
                onPress={toggleTheme}
              >
                <View style={styles.settingLeft}>
                  <Text style={styles.settingIcon}>{isDark ? '🌙' : '☀️'}</Text>
                  <Text style={[styles.settingText, { color: colors.text }]}>
                    Dark Mode
                  </Text>
                </View>
                <View style={[
                  styles.toggle,
                  { backgroundColor: isDark ? colors.primary : colors.border }
                ]}>
                  <View style={[
                    styles.toggleThumb,
                    { transform: [{ translateX: isDark ? 22 : 2 }] }
                  ]} />
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.settingRow}
                onPress={() => {
                  if (isEditing) {
                    setProfile(prev => ({ 
                      ...prev, 
                      notificationsEnabled: !prev.notificationsEnabled 
                    }));
                  }
                }}
                disabled={!isEditing}
              >
                <View style={styles.settingLeft}>
                  <Text style={styles.settingIcon}>🔔</Text>
                  <Text style={[styles.settingText, { color: colors.text }]}>
                    Notifications
                  </Text>
                </View>
                <View style={[
                  styles.toggle,
                  { backgroundColor: profile.notificationsEnabled ? colors.primary : colors.border }
                ]}>
                  <View style={[
                    styles.toggleThumb,
                    { transform: [{ translateX: profile.notificationsEnabled ? 22 : 2 }] }
                  ]} />
                </View>
              </TouchableOpacity>
            </View>

            {/* Logout Button */}
            <TouchableOpacity
              style={[styles.logoutButton, { borderColor: colors.error }]}
              onPress={handleLogout}
            >
              <Text style={[styles.logoutText, { color: colors.error }]}>Logout</Text>
            </TouchableOpacity>
          </ScrollView>
        </LinearGradient>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: 'bold',
  },
  editButton: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    backgroundColor: '#8B5CF6',
    borderRadius: Theme.borderRadius.sm,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: Theme.fontSize.sm,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: Theme.spacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  colorPicker: {
    marginTop: Theme.spacing.lg,
    width: '100%',
  },
  colorGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.sm,
    flexWrap: 'wrap',
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  section: {
    marginBottom: Theme.spacing.lg,
    padding: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.lg,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: '600',
    marginBottom: Theme.spacing.md,
  },
  sectionLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '500',
    marginBottom: Theme.spacing.sm,
  },
  field: {
    marginBottom: Theme.spacing.md,
  },
  fieldLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '500',
    marginBottom: Theme.spacing.sm,
  },
  fieldValue: {
    fontSize: Theme.fontSize.md,
  },
  input: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.sm,
    fontSize: Theme.fontSize.md,
    borderWidth: 1,
  },
  bioInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
  },
  subjectChip: {
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 2,
  },
  subjectChipText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Theme.spacing.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 24,
    marginRight: Theme.spacing.md,
  },
  settingText: {
    fontSize: Theme.fontSize.md,
    fontWeight: '500',
  },
  toggle: {
    width: 50,
    height: 26,
    borderRadius: 13,
    padding: 2,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  logoutButton: {
    marginVertical: Theme.spacing.xl,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 2,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: Theme.fontSize.md,
    fontWeight: '600',
  },
});
