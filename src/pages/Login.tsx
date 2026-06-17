              One short signature. No gas fees, no password to remember.
            </p>
          </div>

          <div className="rounded-[1.4rem] border border-white/80 dark:border-surface-700/70 bg-white/80 dark:bg-surface-800/75 backdrop-blur-2xl shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_24px_48px_-28px_rgba(15,23,42,0.4)] dark:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.65)] p-6 sm:p-8 animate-login-rise-delayed">
            <ConnectWalletButton onSuccess={() => navigate('/')} />
          </div>

          <p className="mt-6 text-center text-xs text-surface-400 dark:text-surface-500 animate-login-rise-late">
            You keep control of your keys — we only verify the signature.
          </p>
        </div>
      </main>
    </div>
  )
}
