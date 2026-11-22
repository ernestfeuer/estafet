import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  users as dummyUsers,
  items as dummyItems,
  books as dummyBooks,
  requests as dummyRequests,
  transactions as dummyTransactions,
  reviews as dummyReviews,
} from '../data/dummy.js'

const AppContext = createContext(null)

const TRANSACTION_STEPS = ['Kesepakatan', 'Bertemu', 'Selesai']

export function AppProvider({ children }) {
  const [users] = useState(dummyUsers)
  const [items, setItems] = useState([...dummyItems, ...dummyBooks])
  const [requests, setRequests] = useState(dummyRequests)
  const [transactions, setTransactions] = useState(dummyTransactions)
  const [reviews, setReviews] = useState(dummyReviews)
  const [favorites, setFavorites] = useState(['i5'])
  const [toasts, setToasts] = useState([])

  const currentUser = users[0]

  const showToast = useCallback((message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3000)
  }, [])

  const getUser = useCallback(
    (id) => users.find((u) => u.id === id) || null,
    [users]
  )

  const getItem = useCallback(
    (id) => items.find((i) => i.id === id) || null,
    [items]
  )

  const toggleFavorite = useCallback((itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    )
  }, [])

  const addItem = useCallback((newItem) => {
    const id = 'new-' + (Date.now() % 100000)
    const item = { ...newItem, id, status: 'tersedia' }
    setItems((prev) => [item, ...prev])
    return item
  }, [])

  const addRequest = useCallback((newRequest) => {
    const id = 'req-' + (Date.now() % 100000)
    const request = { ...newRequest, id, waktu: 'Baru saja', status: 'terbuka' }
    setRequests((prev) => [request, ...prev])
    return request
  }, [])

  const setItemStatus = useCallback((itemId, status) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status } : item))
    )
  }, [])

  const addTransaction = useCallback((itemId, buyerId, status = 'Kesepakatan') => {
    let created = null
    setTransactions((prev) => {
      const existing = prev.find((t) => t.itemId === itemId)
      if (existing) {
        created = existing
        return prev
      }
      const transaction = {
        id: 'tr-' + (Date.now() % 100000),
        itemId,
        buyerId,
        status,
        waktu: 'Baru saja',
      }
      created = transaction
      return [transaction, ...prev]
    })
    return created
  }, [])

  const advanceTransaction = useCallback((transactionId) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id !== transactionId) return t
        const index = TRANSACTION_STEPS.indexOf(t.status)
        if (index < 0 || index >= TRANSACTION_STEPS.length - 1) return t
        return { ...t, status: TRANSACTION_STEPS[index + 1] }
      })
    )
  }, [])

  const setTransactionStatus = useCallback((transactionId, status) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === transactionId ? { ...t, status } : t))
    )
  }, [])

  const addReview = useCallback((review) => {
    const id = 'rev-' + (Date.now() % 100000)
    setReviews((prev) => [
      { ...review, id, waktu: 'Baru saja' },
      ...prev,
    ])
  }, [])

  const value = useMemo(
    () => ({
      users,
      currentUser,
      items,
      books: items.filter((i) => i.kategori === 'Buku'),
      requests,
      transactions,
      reviews,
      favorites,
      toasts,
      transactionSteps: TRANSACTION_STEPS,
      getUser,
      getItem,
      showToast,
      toggleFavorite,
      addItem,
      addRequest,
      setItemStatus,
      addTransaction,
      advanceTransaction,
      setTransactionStatus,
      addReview,
    }),
    [
      users,
      currentUser,
      items,
      requests,
      transactions,
      reviews,
      favorites,
      toasts,
      getUser,
      getItem,
      showToast,
      toggleFavorite,
      addItem,
      addRequest,
      setItemStatus,
      addTransaction,
      advanceTransaction,
      setTransactionStatus,
      addReview,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp harus dipakai di dalam AppProvider')
  return context
}
