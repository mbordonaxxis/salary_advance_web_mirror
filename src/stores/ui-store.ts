import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Notification } from '@/types'

interface UIState {
  // Sidebar
  sidebarCollapsed: boolean
  sidebarMobile: boolean
  
  // Theme
  theme: 'light' | 'dark'
  
  // Notifications
  notifications: Notification[]
  unreadCount: number
  
  // Loading states
  globalLoading: boolean
  
  // Actions
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setSidebarMobile: (mobile: boolean) => void
  toggleTheme: () => void
  setTheme: (theme: 'light' | 'dark') => void
  addNotification: (notification: Omit<Notification, 'id' | 'created_at'>) => void
  removeNotification: (id: string) => void
  markNotificationAsRead: (id: string) => void
  markAllNotificationsAsRead: () => void
  clearNotifications: () => void
  setGlobalLoading: (loading: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Initial state
      sidebarCollapsed: false,
      sidebarMobile: false,
      theme: 'light',
      notifications: [],
      unreadCount: 0,
      globalLoading: false,
      
      // Sidebar actions
      toggleSidebar: () => {
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        }))
      },
      
      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed })
      },
      
      setSidebarMobile: (mobile: boolean) => {
        set({ sidebarMobile: mobile })
      },
      
      // Theme actions
      toggleTheme: () => {
        const currentTheme = get().theme
        const newTheme = currentTheme === 'light' ? 'dark' : 'light'
        
        set({ theme: newTheme })
        
        // Apply theme to document
        if (typeof document !== 'undefined') {
          if (newTheme === 'dark') {
            document.documentElement.classList.add('dark')
          } else {
            document.documentElement.classList.remove('dark')
          }
        }
      },
      
      setTheme: (theme: 'light' | 'dark') => {
        set({ theme })
        
        // Apply theme to document
        if (typeof document !== 'undefined') {
          if (theme === 'dark') {
            document.documentElement.classList.add('dark')
          } else {
            document.documentElement.classList.remove('dark')
          }
        }
      },
      
      // Notification actions
      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: Date.now().toString(),
          created_at: new Date().toISOString(),
          read: false,
        }
        
        set((state) => ({
          notifications: [newNotification, ...state.notifications],
          unreadCount: state.unreadCount + 1,
        }))
        
        // Auto remove after 5 seconds for success/info notifications
        if (notification.type === 'success' || notification.type === 'info') {
          setTimeout(() => {
            get().removeNotification(newNotification.id)
          }, 5000)
        }
      },
      
      removeNotification: (id: string) => {
        set((state) => {
          const notification = state.notifications.find(n => n.id === id)
          const wasUnread = notification && !notification.read
          
          return {
            notifications: state.notifications.filter(n => n.id !== id),
            unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount,
          }
        })
      },
      
      markNotificationAsRead: (id: string) => {
        set((state) => {
          const notifications = state.notifications.map(notification =>
            notification.id === id
              ? { ...notification, read: true }
              : notification
          )
          
          const unreadCount = notifications.filter(n => !n.read).length
          
          return {
            notifications,
            unreadCount,
          }
        })
      },
      
      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map(notification => ({
            ...notification,
            read: true,
          })),
          unreadCount: 0,
        }))
      },
      
      clearNotifications: () => {
        set({
          notifications: [],
          unreadCount: 0,
        })
      },
      
      // Global loading
      setGlobalLoading: (loading: boolean) => {
        set({ globalLoading: loading })
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
)

// Helper hooks for specific UI states
export const useSidebar = () => {
  const {
    sidebarCollapsed,
    sidebarMobile,
    toggleSidebar,
    setSidebarCollapsed,
    setSidebarMobile,
  } = useUIStore()
  
  return {
    collapsed: sidebarCollapsed,
    mobile: sidebarMobile,
    toggle: toggleSidebar,
    setCollapsed: setSidebarCollapsed,
    setMobile: setSidebarMobile,
  }
}

export const useTheme = () => {
  const { theme, toggleTheme, setTheme } = useUIStore()
  
  return {
    theme,
    toggle: toggleTheme,
    setTheme,
    isDark: theme === 'dark',
  }
}

export const useNotifications = () => {
  const {
    notifications,
    unreadCount,
    addNotification,
    removeNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
  } = useUIStore()
  
  return {
    notifications,
    unreadCount,
    add: addNotification,
    remove: removeNotification,
    markAsRead: markNotificationAsRead,
    markAllAsRead: markAllNotificationsAsRead,
    clear: clearNotifications,
  }
} 