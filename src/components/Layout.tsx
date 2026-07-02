      </nav>
    </div>
  )
}
          </svg>
        </button>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white/90 dark:bg-surface-900/90 backdrop-blur-xl border-t border-surface-200/80 dark:border-surface-800 safe-area-pb safe-area-px shadow-[0_-8px_24px_-18px_rgba(15,23,42,0.15)]">
        <div className="page-shell flex justify-between sm:justify-around px-0.5">
          {navItems.map(({ to, label, icon }) => {
            const active = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`relative flex flex-1 sm:flex-none flex-col items-center justify-center py-2 sm:py-2.5 px-1 sm:px-3 min-w-0 max-w-[5.5rem] sm:max-w-none transition-colors duration-200 ${
                  active
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-surface-400 hover:text-surface-700 dark:text-surface-500 dark:hover:text-surface-300'
                }`}
              >
                <span className={`mb-0.5 transition-transform duration-200 ${active ? '-translate-y-0.5' : ''}`}>{icon}</span>
                <span className="text-[10px] sm:text-[11px] font-medium truncate w-full text-center">{label}</span>
                {active && (
                  <span className="absolute bottom-1 h-0.5 w-4 rounded-full bg-primary-500 dark:bg-primary-400 animate-nav-dot" aria-hidden="true" />
                )}
              </Link>
            )
          })}
        </div>
