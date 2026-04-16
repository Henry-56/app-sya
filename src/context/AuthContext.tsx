import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Device } from '../types';
import { mockDb } from '../lib/mockDb';

interface AuthContextType {
  user: User | null;
  device: Device | null;
  login: (email: string) => void;
  logout: () => void;
  register: (email: string) => void;
  verifyDevice: () => void;
  isLoading: boolean;
  allDevices: Device[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [device, setDevice] = useState<Device | null>(null);
  const [allDevices, setAllDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUserId = localStorage.getItem('auth_user_id');
    const storedDeviceId = localStorage.getItem('auth_device_id');

    if (storedUserId) {
      const foundUser = mockDb.getUserById(storedUserId);
      if (foundUser) {
        setUser(foundUser);
        if (storedDeviceId) {
          const foundDevice = mockDb.getDevice(storedDeviceId);
          if (foundDevice && foundDevice.userId === foundUser.id) {
            setDevice(foundDevice);
          } else {
            // Register new device
            const newDevice = mockDb.registerDevice(foundUser.id, navigator.userAgent);
            setDevice(newDevice);
            localStorage.setItem('auth_device_id', newDevice.id);
          }
        } else {
          const newDevice = mockDb.registerDevice(foundUser.id, navigator.userAgent);
          setDevice(newDevice);
          localStorage.setItem('auth_device_id', newDevice.id);
        }
      }
      
      const userDevices = mockDb.getDevicesByUser(storedUserId);
      setAllDevices(userDevices);
    }
    setIsLoading(false);
  }, []);

  const login = (email: string) => {
    let foundUser = mockDb.getUserByEmail(email);
    if (!foundUser) {
      // Auto register for MVP simplicity if not exists
      foundUser = mockDb.createUser({ email });
    }
    
    setUser(foundUser);
    localStorage.setItem('auth_user_id', foundUser.id);

    // Handle device
    const storedDeviceId = localStorage.getItem('auth_device_id');
    let currentDevice = storedDeviceId ? mockDb.getDevice(storedDeviceId) : null;
    
    if (!currentDevice || currentDevice.userId !== foundUser.id) {
      currentDevice = mockDb.registerDevice(foundUser.id, navigator.userAgent);
      localStorage.setItem('auth_device_id', currentDevice.id);
    }
    setDevice(currentDevice);
    setAllDevices(mockDb.getDevicesByUser(foundUser.id));
  };

  const register = (email: string) => {
    login(email); // Same as login for this MVP
  };

  const logout = () => {
    setUser(null);
    setDevice(null);
    setAllDevices([]);
    localStorage.removeItem('auth_user_id');
    localStorage.removeItem('auth_device_id');
  };

  const verifyDevice = () => {
    if (device && user) {
      mockDb.trustDevice(device.id);
      setDevice({ ...device, esConfiable: true });
      setAllDevices(mockDb.getDevicesByUser(user.id));
    }
  };

  return (
    <AuthContext.Provider value={{ user, device, allDevices, login, logout, register, verifyDevice, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
