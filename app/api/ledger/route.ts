import { NextRequest, NextResponse } from 'next/server';
import { ledger } from '@/lib/ledger';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const txnId = searchParams.get('txnId');

        // If txnId is provided, return that specific transaction
        if (txnId) {
            const transaction = ledger.getTransaction(txnId);
            if (!transaction) {
                return NextResponse.json(
                    { error: 'Transaction not found' },
                    { status: 404 }
                );
            }
            return NextResponse.json({ transaction });
        }

        // Otherwise return all transactions and stats
        const transactions = ledger.getAllTransactions();
        const stats = ledger.getStats();

        return NextResponse.json({
            transactions,
            stats
        });
    } catch (error) {
        console.error('Error fetching ledger:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
