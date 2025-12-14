'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useBilling } from '@flowglad/nextjs';
import type { Transaction } from '@/lib/ledger';
import { formatCurrency } from '@/lib/parser';

type UserRole = 'proposer' | 'counterparty';

export default function TransactionDashboard() {
    const params = useParams();
    const searchParams = useSearchParams();
    const txnId = params.id as string;

    // Flowglad billing hook
    const { createCheckoutSession } = useBilling();

    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [currentRole, setCurrentRole] = useState<UserRole>('proposer');
    const [isLoading, setIsLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [totalVolume, setTotalVolume] = useState(0);
    const [feePaid, setFeePaid] = useState(false);

    const fetchTransaction = useCallback(async () => {
        try {
            const res = await fetch(`/api/ledger?txnId=${txnId}`);
            const data = await res.json();

            if (data.transaction) {
                setTransaction(data.transaction);
            }

            // Also fetch stats for volume
            const statsRes = await fetch('/api/ledger');
            const statsData = await statsRes.json();
            setTotalVolume(statsData.stats?.totalVolume || 0);
        } catch (err) {
            console.error('Failed to fetch transaction:', err);
        } finally {
            setIsLoading(false);
        }
    }, [txnId]);

    useEffect(() => {
        fetchTransaction();

        // Check for role in URL
        const roleParam = searchParams.get('role');
        if (roleParam === 'proposer' || roleParam === 'counterparty') {
            setCurrentRole(roleParam);
        }
    }, [fetchTransaction, searchParams]);

    const handleDeposit = async () => {
        if (!transaction) return;
        setActionLoading(true);
        setMessage(null);

        try {
            const res = await fetch('/api/deposit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ txnId, role: currentRole })
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage({ type: 'error', text: data.error });
                return;
            }

            setTransaction(data.transaction);
            setMessage({ type: 'success', text: data.message });
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to deposit. Please try again.' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleRelease = async () => {
        if (!transaction) return;
        setActionLoading(true);
        setMessage(null);

        try {
            const res = await fetch('/api/release', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ txnId })
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage({ type: 'error', text: data.error });
                return;
            }

            setTransaction(data.transaction);
            setTotalVolume(data.totalVolumeMoved);
            setMessage({ type: 'success', text: data.message });
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to release. Please try again.' });
        } finally {
            setActionLoading(false);
        }
    };

    // Handle agent fee payment via Flowglad
    const handlePayFee = async () => {
        if (!transaction) return;
        setActionLoading(true);
        setMessage(null);

        // Check if createCheckoutSession is available
        if (!createCheckoutSession) {
            // Demo mode - simulate payment
            simulatePayment();
            return;
        }

        try {
            // Create a checkout session for the agent fee
            // Note: Use a valid Flowglad price ID (starts with 'price_')
            const result = await createCheckoutSession({
                priceId: 'price_0WiANu1Z6VCf6KmZ1zj6D', // Replace with actual price ID
                successUrl: `${window.location.origin}/txn/${txnId}?payment=success`,
                cancelUrl: `${window.location.origin}/txn/${txnId}?payment=cancelled`,
                autoRedirect: true,
            });

            // If createCheckoutSession doesn't redirect and returns an error
            if (!result || (result as { error?: unknown }).error) {
                console.log('Flowglad returned error, using demo mode');
                simulatePayment();
            }
        } catch (err) {
            console.log('Flowglad checkout error, using demo mode:', err);
            // Demo mode fallback - simulate successful payment
            simulatePayment();
        }
    };

    // Demo payment simulation
    const simulatePayment = () => {
        if (!transaction) return;
        console.log('💳 Demo: Simulating agent fee payment of', formatCurrency(transaction.agentFee));
        setFeePaid(true);
        setMessage({ type: 'success', text: `Demo: Agent fee of ${formatCurrency(transaction.agentFee)} marked as paid!` });
        setActionLoading(false);
    };

    // Manual demo mode trigger
    const handleDemoPayment = () => {
        if (!transaction) return;
        simulatePayment();
    };

    // Check for payment success in URL params
    useEffect(() => {
        const paymentStatus = searchParams.get('payment');
        if (paymentStatus === 'success') {
            setFeePaid(true);
            setMessage({ type: 'success', text: 'Agent fee paid successfully! You can now release the escrow.' });
        }
    }, [searchParams]);

    if (isLoading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div className="animate-pulse" style={{ fontSize: '24px' }}>
                    ⏳ Loading escrow...
                </div>
            </div>
        );
    }

    if (!transaction) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '20px'
            }}>
                <div style={{ fontSize: '48px' }}>🔍</div>
                <h2>Transaction Not Found</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    ID: {txnId}
                </p>
                <Link href="/" className="btn btn-primary">
                    ← Back to Home
                </Link>
            </div>
        );
    }

    const canDeposit = currentRole === 'proposer'
        ? transaction.asset1Status === 'Pending'
        : transaction.asset2Status === 'Pending';

    const canRelease = transaction.asset1Status === 'Deposited' &&
        transaction.asset2Status === 'Deposited' &&
        transaction.status !== 'Completed';

    const isCompleted = transaction.status === 'Completed';

    return (
        <main style={{
            minHeight: '100vh',
            padding: '40px 20px'
        }}>
            {/* Volume Ticker */}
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
                background: 'rgba(10, 10, 15, 0.9)',
                backdropFilter: 'blur(10px)',
                zIndex: 100
            }}>
                <span style={{ color: 'var(--text-secondary)' }}>📈 Total Platform Volume:</span>{' '}
                <span className="text-gradient" style={{ fontSize: '16px' }}>
                    ${totalVolume.toLocaleString()}
                </span>
            </div>

            <div style={{
                maxWidth: '1000px',
                margin: '60px auto 0'
            }}>
                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '32px',
                    flexWrap: 'wrap',
                    gap: '16px'
                }}>
                    <div>
                        <Link href="/" style={{
                            color: 'var(--text-muted)',
                            textDecoration: 'none',
                            fontSize: '14px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginBottom: '8px'
                        }}>
                            ← Back to Home
                        </Link>
                        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>
                            Escrow Dashboard
                        </h1>
                        <p style={{
                            color: 'var(--text-muted)',
                            fontSize: '13px',
                            fontFamily: 'monospace'
                        }}>
                            ID: {transaction.id}
                        </p>
                    </div>

                    {/* Role Switcher */}
                    <div className="glass-card" style={{
                        display: 'flex',
                        gap: '8px',
                        padding: '8px'
                    }}>
                        <button
                            className={`btn ${currentRole === 'proposer' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setCurrentRole('proposer')}
                        >
                            👤 Proposer ({transaction.proposer})
                        </button>
                        <button
                            className={`btn ${currentRole === 'counterparty' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setCurrentRole('counterparty')}
                        >
                            👥 Counterparty ({transaction.counterparty})
                        </button>
                    </div>
                </div>

                {/* Status Message */}
                {message && (
                    <div className="animate-slide-up" style={{
                        padding: '16px 20px',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '24px',
                        background: message.type === 'success' ? 'var(--success-bg)' : 'var(--error-bg)',
                        color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
                        fontWeight: 500
                    }}>
                        {message.type === 'success' ? '✅' : '❌'} {message.text}
                    </div>
                )}

                {/* Completed Banner */}
                {isCompleted && (
                    <div className="animate-slide-up" style={{
                        padding: '24px',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: '24px',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.05) 100%)',
                        border: '1px solid var(--success)',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                        <h2 style={{ color: 'var(--success)', marginBottom: '8px' }}>
                            Escrow Completed!
                        </h2>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            All assets have been successfully transferred.
                        </p>
                    </div>
                )}

                {/* Main Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '24px'
                }}>
                    {/* Fee Widget - Prominent Display */}
                    <div className="glass-card" style={{
                        gridColumn: '1 / -1',
                        padding: '32px',
                        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.05) 100%)'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{
                                fontSize: '14px',
                                color: 'var(--text-muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '8px'
                            }}>
                                💎 Principal Value
                            </div>
                            <div className="text-gradient" style={{
                                fontSize: '48px',
                                fontWeight: 800,
                                marginBottom: '24px'
                            }}>
                                {formatCurrency(transaction.principalValue)}
                            </div>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'center',
                                gap: '40px',
                                flexWrap: 'wrap'
                            }}>
                                <div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Fee Rate</div>
                                    <div style={{ fontSize: '20px', fontWeight: 600 }}>
                                        {(transaction.feePercentage * 100).toFixed(1)}%
                                    </div>
                                </div>
                                <div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Agent Fee</div>
                                    <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--warning)' }}>
                                        {formatCurrency(transaction.agentFee)}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Net to Counterparty</div>
                                    <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--success)' }}>
                                        {formatCurrency(transaction.principalValue - transaction.agentFee)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Asset 1 - Proposer's Asset */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '16px'
                        }}>
                            <h3 style={{ fontWeight: 600 }}>🎨 Asset 1</h3>
                            <span className={`badge badge-${transaction.asset1Status.toLowerCase()}`}>
                                {transaction.asset1Status}
                            </span>
                        </div>

                        <div style={{
                            padding: '16px',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '16px'
                        }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '4px' }}>
                                Description
                            </div>
                            <div style={{ fontWeight: 500 }}>
                                {transaction.assetDescription}
                            </div>
                        </div>

                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            <strong>From:</strong> {transaction.proposer}
                        </div>

                        {currentRole === 'proposer' && canDeposit && (
                            <button
                                className="btn btn-primary"
                                onClick={handleDeposit}
                                disabled={actionLoading}
                                style={{ width: '100%', marginTop: '16px' }}
                            >
                                {actionLoading ? '⏳ Processing...' : '💰 Deposit Asset'}
                            </button>
                        )}
                    </div>

                    {/* Asset 2 - Counterparty's Cash */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '16px'
                        }}>
                            <h3 style={{ fontWeight: 600 }}>💵 Asset 2</h3>
                            <span className={`badge badge-${transaction.asset2Status.toLowerCase()}`}>
                                {transaction.asset2Status}
                            </span>
                        </div>

                        <div style={{
                            padding: '16px',
                            background: 'var(--bg-secondary)',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '16px'
                        }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '4px' }}>
                                Cash Payment
                            </div>
                            <div style={{ fontWeight: 500, fontSize: '24px' }}>
                                {formatCurrency(transaction.principalValue)}
                            </div>
                        </div>

                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            <strong>From:</strong> {transaction.counterparty}
                        </div>

                        {currentRole === 'counterparty' && canDeposit && (
                            <button
                                className="btn btn-primary"
                                onClick={handleDeposit}
                                disabled={actionLoading}
                                style={{ width: '100%', marginTop: '16px' }}
                            >
                                {actionLoading ? '⏳ Processing...' : '💰 Deposit Cash'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Release Button */}
                {canRelease && (
                    <div className="glass-card animate-slide-up" style={{
                        padding: '32px',
                        marginTop: '24px',
                        textAlign: 'center',
                        background: feePaid
                            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)'
                            : 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)',
                        border: feePaid
                            ? '1px solid rgba(16, 185, 129, 0.3)'
                            : '1px solid rgba(245, 158, 11, 0.3)'
                    }}>
                        <div style={{ fontSize: '32px', marginBottom: '12px' }}>
                            {feePaid ? '✨' : '💳'}
                        </div>
                        <h3 style={{ marginBottom: '8px' }}>
                            {feePaid ? 'Both Assets Deposited!' : 'Pay Agent Fee to Release'}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
                            {feePaid
                                ? 'Ready to execute the escrow release. This will transfer assets to their recipients.'
                                : `Pay the agent fee of ${formatCurrency(transaction.agentFee)} to proceed with the escrow release.`
                            }
                        </p>

                        {!feePaid ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
                                <button
                                    className="btn btn-primary"
                                    onClick={handlePayFee}
                                    disabled={actionLoading}
                                    style={{ padding: '16px 48px', fontSize: '16px' }}
                                >
                                    {actionLoading ? '⏳ Processing...' : `💳 Pay ${formatCurrency(transaction.agentFee)} via Flowglad`}
                                </button>
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    Powered by Flowglad • Secure payment processing
                                </span>
                                <button
                                    className="btn btn-secondary"
                                    onClick={handleDemoPayment}
                                    disabled={actionLoading}
                                    style={{ padding: '10px 24px', fontSize: '13px', marginTop: '8px' }}
                                >
                                    🎮 Skip to Demo Mode
                                </button>
                            </div>
                        ) : (
                            <button
                                className="btn btn-success"
                                onClick={handleRelease}
                                disabled={actionLoading}
                                style={{ padding: '16px 48px', fontSize: '16px' }}
                            >
                                {actionLoading ? '⏳ Executing...' : '🚀 Release Escrow'}
                            </button>
                        )}
                    </div>
                )}

                {/* Transaction Timeline */}
                <div className="glass-card" style={{
                    padding: '24px',
                    marginTop: '24px'
                }}>
                    <h3 style={{ marginBottom: '20px', fontWeight: 600 }}>📋 Transaction Details</h3>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '16px'
                    }}>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Status</div>
                            <div style={{ fontWeight: 600 }}>{transaction.status}</div>
                        </div>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Created</div>
                            <div style={{ fontWeight: 600 }}>
                                {new Date(transaction.createdAt).toLocaleString()}
                            </div>
                        </div>
                        {transaction.completedAt && (
                            <div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Completed</div>
                                <div style={{ fontWeight: 600, color: 'var(--success)' }}>
                                    {new Date(transaction.completedAt).toLocaleString()}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
