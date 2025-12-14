import { NextRequest, NextResponse } from 'next/server';
import { ledger } from '@/lib/ledger';
import { parseIntent } from '@/lib/parser';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prompt, proposer = 'You' } = body;

        if (!prompt || typeof prompt !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid prompt' },
                { status: 400 }
            );
        }

        // Parse the natural language prompt
        const parsed = parseIntent(prompt);

        if (!parsed.isValid) {
            return NextResponse.json(
                { error: 'Could not parse intent', details: parsed.errors },
                { status: 400 }
            );
        }

        // Create the transaction
        const transaction = ledger.createTransaction({
            principalValue: parsed.principalValue,
            assetDescription: parsed.assetDescription,
            proposer,
            counterparty: parsed.counterparty,
            feePercentage: parsed.feePercentage
        });

        return NextResponse.json({
            success: true,
            transaction,
            parsed
        });
    } catch (error) {
        console.error('Error creating transaction:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
