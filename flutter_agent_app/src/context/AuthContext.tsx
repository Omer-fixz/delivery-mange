import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

interface User {
  uid: string;
  phoneNumber: string;
  name?: string;
  photoURL?: string;
  isAgent: boolean;
  status: 'pending' | 'active' | 'inactive';
  escrowBalance: number;
  area: string;
  vehicleType: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithPhone: (phoneNumber: string) => Promise<void>;
  confirmCode: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmation, setConfirmation] = useState<any>(null);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user profile from Firestore
        const userDoc = await firestore()
          .collection('agents')
          .doc(firebaseUser.uid)
          .get();

        if (userDoc.exists) {
          const userData = userDoc.data();
          setUser({
            uid: firebaseUser.uid,
            phoneNumber: firebaseUser.phoneNumber || '',
            ...userData,
          } as User);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return subscriber;
  }, []);

  const signInWithPhone = async (phoneNumber: string) => {
    try {
      const confirmationResult = await auth().signInWithPhoneNumber(phoneNumber);
      setConfirmation(confirmationResult);
    } catch (error) {
      throw error;
    }
  };

  const confirmCode = async (code: string) => {
    try {
      await confirmation.confirm(code);
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await auth().signOut();
    } catch (error) {
      throw error;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return;

    try {
      await firestore()
        .collection('agents')
        .doc(user.uid)
        .update(data);
      setUser({ ...user, ...data });
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signInWithPhone,
    confirmCode,
    signOut,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
