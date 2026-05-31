      id: 'injected-evm',
      name: 'Browser wallet',
      detail: '',
      chain: 'evm',
      provider: window.ethereum,
    })
  }

  return wallets
}

export function useWalletConnect(onSuccess?: () => void) {
  const { loginWithWallet } = useAuth()
  const [error, setError] = useState('')
  const [stage, setStage] = useState<ConnectStage>('idle')
  const [wallets, setWallets] = useState<DetectedWallet[]>([])
  const [eip6963] = useState(() => new Map<string, { name: string; provider: EthereumProvider }>())

  const busy = stage !== 'idle' && stage !== 'done'

  const refresh = useCallback(() => {
    setWallets(detectInstalledWallets(eip6963))
  }, [eip6963])

  useEffect(() => {
    const onAnnounce = (event: WindowEventMap['eip6963:announceProvider']) => {
      const { info, provider } = event.detail
      eip6963.set(info.rdns || info.uuid, { name: info.name, provider })
      refresh()
    }

    window.addEventListener('eip6963:announceProvider', onAnnounce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))

    refresh()
    const t1 = window.setTimeout(refresh, 100)
    const t2 = window.setTimeout(refresh, 500)
    const t3 = window.setTimeout(refresh, 1200)

    return () => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [eip6963, refresh])

  const connectEvmProvider = useCallback(
    async (wallet: DetectedWallet) => {
      setError('')
      let current: ConnectStage = 'opening'
      setStage('opening')
      try {
        const provider = wallet.provider as EthereumProvider
        const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[]
        const rawAddress = accounts[0]
        if (!rawAddress) {
          setError('No account selected in wallet.')
          setStage('idle')
          return
        }

        const address = getAddress(rawAddress)
        current = 'signing'
        setStage('signing')

        const nonceRes = await fetch('/api/auth/nonce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address }),
        })
        if (!nonceRes.ok) throw new Error('Failed to get sign-in request')
        const { nonce } = await nonceRes.json()

        const signature = (await provider.request({
          method: 'personal_sign',
          params: [nonce, address],
        })) as string

        current = 'verifying'
        setStage('verifying')
        await loginWithWallet(address, nonce, signature)
        setStage('done')
        onSuccess?.()
      } catch (err) {
        setError(friendlyError(err, current))
        setStage('idle')
      }
    },
    [loginWithWallet, onSuccess]
  )

  const connectSolanaProvider = useCallback(
    async (wallet: DetectedWallet) => {
      setError('')
      let current: ConnectStage = 'opening'
      setStage('opening')
      try {
