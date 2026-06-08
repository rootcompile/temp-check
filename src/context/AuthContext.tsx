
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth needs AuthProvider')
  return ctx
}
      localStorage.removeItem('accessToken')
      setUser(null)
      setAccessToken(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!accessToken) {
      refreshAuth()
      return
    }
    api.get('/auth/me')
      .then(setUser)
      .catch(refreshAuth)
      .finally(() => setLoading(false))
  }, [accessToken, refreshAuth])

  const loginWithWallet = async (address: string, message: string, signature: string) => {
    const res = await fetch('/api/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address, message, signature }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error((err as { error?: string }).error || 'Wallet sign-in failed')
    }
    const data = await res.json()
    const token = data.accessToken ?? data.token
    localStorage.setItem('accessToken', token)
    setAccessToken(token)
    setUser(data.user)
  }

  const logout = async () => {
    localStorage.removeItem('accessToken')
    setUser(null)
    setAccessToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, loginWithWallet, logout, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  )
}
