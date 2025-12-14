import { NextRequest, NextResponse } from 'next/server';
import { ledger } from '@/lib/ledger';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { txnId } = body;

        if (!txnId || typeof txnId !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid txnId' },
                { status: 400 }
            );
        }

        // Get the transaction first to check status
        const existingTxn = ledger.getTransaction(txnId);

        if (!existingTxn) {
            return NextResponse.json(
                { error: 'Transaction not found' },
                { status: 404 }
            );
        }

        if (existingTxn.asset1Status !== 'Deposited' || existingTxn.asset2Status !== 'Deposited') {
            return NextResponse.json(
                { error: 'Cannot release: Both assets must be deposited first' },
                { status: 400 }
            );
        }

        const transaction = ledger.release(txnId);

        if (!transaction) {
            return NextResponse.json(
                { error: 'Release failed' },
                { status: 500 }
            );
        }

        const stats = ledger.getStats();

        return NextResponse.json({
            success: true,
            transaction,
            volumeAdded: transaction.principalValue + transaction.agentFee,
            totalVolumeMoved: stats.totalVolume,
            message: `Escrow released! Principal of $${transaction.principalValue.toLocaleString()} transferred. Agent fee of $${transaction.agentFee.toLocaleString()} collected.`
        });
    } catch (error) {
        console.error('Error releasing:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
