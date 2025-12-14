import { NextRequest, NextResponse } from 'next/server';
import { ledger } from '@/lib/ledger';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { txnId, role } = body;

        if (!txnId || typeof txnId !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid txnId' },
                { status: 400 }
            );
        }

        if (!role || !['proposer', 'counterparty'].includes(role)) {
            return NextResponse.json(
                { error: 'Role must be "proposer" or "counterparty"' },
                { status: 400 }
            );
        }

        const transaction = ledger.deposit(txnId, role as 'proposer' | 'counterparty');

        if (!transaction) {
            return NextResponse.json(
                { error: 'Transaction not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            transaction,
            message: `${role === 'proposer' ? 'Asset' : 'Cash'} deposited successfully`
        });
    } catch (error) {
        console.error('Error depositing:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
