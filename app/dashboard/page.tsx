'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';

interface Stats {
  totalVolume: number;
  completedTransactions: number;
  pendingTransactions: number;
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetchStats();

    // Initial check
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));

    // Listen for changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // If we have a session, we have a user
      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }

      if (event === 'SIGNED_IN') {
        router.refresh();
      }
    });

    inputRef.current?.focus();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    router.refresh();
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/ledger');
      const data = await res.json();
      setStats(data.stats);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, proposer: 'You' })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.details?.join(', ') || data.error);
        return;
      }

      // Navigate to the transaction dashboard
      router.push(`/txn/${data.transaction.id}`);
    } catch (err) {
      setError('Failed to create transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const examplePrompts = [
    "I want to exchange a unique NFT worth $20,000 for $20,000 cash. The counterparty is @Alice. Let's use a 1% fee.",
    "Trade my rare digital art collection worth $15,000 with @Bob. Agent fee is 2%.",
    "Sell my vintage watch token for $8,500 to @Charlie. Commission 1.5%."
  ];

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px'
    }}>
      {/* Volume Ticker */}
      {stats && (
        <div className="volume-ticker" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          padding: '12px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: 600,
          borderBottom: '1px solid var(--border-color)',
          zIndex: 10
        }}>
          <span style={{ color: 'var(--text-secondary)' }}>📈 Total Platform Volume:</span>{' '}
          <span className="text-gradient" style={{ fontSize: '16px' }}>
            ${stats.totalVolume.toLocaleString()}
          </span>
          <span style={{ color: 'var(--text-muted)', marginLeft: '20px' }}>
            {stats.completedTransactions} completed • {stats.pendingTransactions} pending
          </span>
        </div>
      )}

      {/* Auth Header */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 20
      }}>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:inline">{user.email}</span>
            <button
              onClick={handleSignOut}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => router.push('/login')}
            className="btn btn-primary"
            style={{ padding: '10px 20px' }}
          >
            Login / Sign Up
          </button>
        )}
      </div>

      {/* Hero Section */}
      <div style={{
        maxWidth: '800px',
        width: '100%',
        textAlign: 'center',
        marginTop: '80px',
        marginBottom: '40px'
      }} className="animate-slide-up">
        <div style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--accent-primary)',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: '16px'
        }}>
          ✦ Dynamic Negotiation Escrow Agent
        </div>

        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 56px)',
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: '20px'
        }}>
          Secure <span className="text-gradient">High-Value</span> Exchanges<br />
          With Natural Language
        </h1>

        <p style={{
          fontSize: '18px',
          color: 'var(--text-secondary)',
          maxWidth: '600px',
          margin: '0 auto 40px'
        }}>
          Describe your escrow deal in plain English. We&apos;ll generate a unique
          three-party dashboard and handle the transactional logic automatically.
        </p>
      </div>

      {/* Chat Input */}
      <div className="glass-card animate-slide-up" style={{
        maxWidth: '700px',
        width: '100%',
        padding: '32px',
        animationDelay: '0.1s'
      }}>
        <form onSubmit={handleSubmit}>
          <div style={{ position: 'relative' }}>
            <textarea
              ref={inputRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your escrow deal... (e.g., I want to exchange a unique NFT worth $20,000 for cash. The counterparty is @Alice. Use a 1% fee.)"
              className="input"
              style={{
                minHeight: '140px',
                resize: 'vertical',
                paddingBottom: '60px'
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              className="btn btn-primary"
              style={{
                position: 'absolute',
                bottom: '16px',
                right: '16px'
              }}
            >
              {isLoading ? (
                <>
                  <span className="animate-pulse">⏳</span>
                  Processing...
                </>
              ) : (
                <>
                  Generate Escrow
                  <span style={{ marginLeft: '4px' }}>→</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div style={{
            marginTop: '16px',
            padding: '16px',
            background: 'var(--error-bg)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--error)',
            fontSize: '14px'
          }}>
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Example Prompts */}
      <div className="animate-slide-up" style={{
        maxWidth: '700px',
        width: '100%',
        marginTop: '24px',
        animationDelay: '0.2s'
      }}>
        <p style={{
          fontSize: '13px',
          color: 'var(--text-muted)',
          marginBottom: '12px'
        }}>
          💡 Try these examples:
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {examplePrompts.map((example, i) => (
            <button
              key={i}
              onClick={() => setPrompt(example)}
              style={{
                textAlign: 'left',
                padding: '12px 16px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-primary)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              &quot;{example}&quot;
            </button>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        maxWidth: '700px',
        width: '100%',
        marginTop: '60px'
      }}>
        {[
          { icon: '🎯', title: 'Intent Parsing', desc: 'Natural language to contract' },
          { icon: '🔒', title: 'Secure Escrow', desc: 'Three-party protection' },
          { icon: '⚡', title: 'Instant Settlement', desc: 'Real-time releases' },
          { icon: '📊', title: 'Volume Tracking', desc: 'Full transparency' }
        ].map((feature, i) => (
          <div key={i} className="glass-card" style={{
            padding: '24px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>{feature.icon}</div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{feature.title}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{feature.desc}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
