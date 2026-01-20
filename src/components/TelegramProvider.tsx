'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

interface WebApp {
  initData: string;
  initDataUnsafe: {
    user?: TelegramUser;
    query_id?: string;
    auth_date?: number;
    hash?: string;
  };
  version: string;
  platform: string;
  colorScheme: string;
  themeParams: Record<string, string>;
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  BackButton: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
  };
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    isProgressVisible: boolean;
    setText: (text: string) => void;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    showProgress: (leaveActive: boolean) => void;
    hideProgress: () => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: WebApp;
    };
  }
}

interface TelegramContextType {
  user: TelegramUser | null;
  isReady: boolean;
  isDev: boolean;
  showBackButton: (show: boolean) => void;
  onBackButtonClick: (callback: () => void) => void;
}

const TelegramContext = createContext<TelegramContextType>({
  user: null,
  isReady: false,
  isDev: false,
  showBackButton: () => {},
  onBackButtonClick: () => {},
});

export function useTelegram() {
  return useContext(TelegramContext);
}

// Mock user for development
const mockUser: TelegramUser = {
  id: 123456789,
  first_name: 'Test',
  last_name: 'User',
  username: 'testuser',
  language_code: 'en',
  is_premium: false,
};

interface TelegramProviderProps {
  children: ReactNode;
}

export function TelegramProvider({ children }: TelegramProviderProps) {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isDev, setIsDev] = useState(false);

  useEffect(() => {
    const initTelegram = () => {
      try {
        // Check if we're in Telegram WebApp environment
        const tg = window.Telegram?.WebApp;
        
        if (!tg) {
          // Development mode - use mock user
          console.log('Running in development mode');
          setUser(mockUser);
          setIsDev(true);
          setIsReady(true);
          return;
        }

        // Configure Telegram WebApp
        tg.ready();
        tg.expand();
        
        // Set theme colors
        if (tg.setHeaderColor) {
          tg.setHeaderColor('#000000');
        }
        if (tg.setBackgroundColor) {
          tg.setBackgroundColor('#000000');
        }

        // Get user data
        const telegramUser = tg.initDataUnsafe?.user;
        if (telegramUser) {
          setUser(telegramUser);
        } else {
          // Fallback to dev mode if no user data
          console.log('No user data, using development mode');
          setUser(mockUser);
          setIsDev(true);
        }

        setIsReady(true);
      } catch (error) {
        console.error('Failed to initialize Telegram:', error);
        // Fallback to dev mode on error
        setUser(mockUser);
        setIsDev(true);
        setIsReady(true);
      }
    };

    // Wait for window to be available
    if (typeof window !== 'undefined') {
      initTelegram();
    }
  }, []);

  const showBackButton = (show: boolean) => {
    if (isDev) return;
    
    try {
      const tg = window.Telegram?.WebApp;
      if (tg?.BackButton) {
        if (show) {
          tg.BackButton.show();
        } else {
          tg.BackButton.hide();
        }
      }
    } catch (error) {
      console.error('Back button error:', error);
    }
  };

  const onBackButtonClick = (callback: () => void) => {
    if (isDev) return;
    
    try {
      const tg = window.Telegram?.WebApp;
      if (tg?.BackButton) {
        tg.BackButton.onClick(callback);
      }
    } catch (error) {
      console.error('Back button click error:', error);
    }
  };

  if (!isReady) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <TelegramContext.Provider
      value={{
        user,
        isReady,
        isDev,
        showBackButton,
        onBackButtonClick,
      }}
    >
      {children}
    </TelegramContext.Provider>
  );
}
