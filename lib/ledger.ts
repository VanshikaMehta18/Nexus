import { v4 as uuidv4 } from 'uuid';

export type AssetStatus = 'Pending' | 'Deposited' | 'Released';
export type ContractStatus = 'ContractGenerated' | 'InProgress' | 'Completed' | 'Cancelled';

export interface Transaction {
  id: string;
  principalValue: number;
  assetDescription: string;
  proposer: string;
  counterparty: string;
  feePercentage: number;
  agentFee: number;
  asset1Status: AssetStatus;  // Proposer's asset
  asset2Status: AssetStatus;  // Counterparty's asset
  status: ContractStatus;
  createdAt: string;
  completedAt?: string;
}

// In-memory ledger with pre-seeded transactions
class EscrowLedger {
  private transactions: Map<string, Transaction> = new Map();
  public totalVolumeMoved: number = 0;

  constructor() {
    this.seedTransactions();
  }

  private seedTransactions(): void {
    // Pre-seed with 5 high-value completed transactions for demo
    const seeds: Omit<Transaction, 'id' | 'createdAt'>[] = [
      {
        principalValue: 15000,
        assetDescription: 'Rare Digital Art Collection',
        proposer: 'Marcus',
        counterparty: 'Elena',
        feePercentage: 0.02,
        agentFee: 300,
        asset1Status: 'Released',
        asset2Status: 'Released',
        status: 'Completed',
        completedAt: '2024-12-10T10:00:00Z'
      },
      {
        principalValue: 12000,
        assetDescription: 'Vintage Watch NFT',
        proposer: 'David',
        counterparty: 'Sarah',
        feePercentage: 0.015,
        agentFee: 180,
        asset1Status: 'Released',
        asset2Status: 'Released',
        status: 'Completed',
        completedAt: '2024-12-11T14:30:00Z'
      },
      {
        principalValue: 8500,
        assetDescription: 'Gaming Character Skin Bundle',
        proposer: 'Alex',
        counterparty: 'Jordan',
        feePercentage: 0.01,
        agentFee: 85,
        asset1Status: 'Released',
        asset2Status: 'Released',
        status: 'Completed',
        completedAt: '2024-12-12T09:15:00Z'
      },
      {
        principalValue: 10000,
        assetDescription: 'Exclusive Music Rights',
        proposer: 'Nina',
        counterparty: 'Carlos',
        feePercentage: 0.02,
        agentFee: 200,
        asset1Status: 'Released',
        asset2Status: 'Released',
        status: 'Completed',
        completedAt: '2024-12-13T16:45:00Z'
      },
      {
        principalValue: 7500,
        assetDescription: 'Virtual Real Estate Plot',
        proposer: 'Liam',
        counterparty: 'Mia',
        feePercentage: 0.01,
        agentFee: 75,
        asset1Status: 'Released',
        asset2Status: 'Released',
        status: 'Completed',
        completedAt: '2024-12-14T08:00:00Z'
      }
    ];

    seeds.forEach(seed => {
      const txn: Transaction = {
        ...seed,
        id: uuidv4(),
        createdAt: seed.completedAt!.replace('T', 'T').slice(0, -1) + 'Z'
      };
      this.transactions.set(txn.id, txn);
      // Add to volume tracker
      this.totalVolumeMoved += txn.principalValue + txn.agentFee;
    });

    console.log(`📊 Ledger seeded with ${seeds.length} transactions. Total volume: $${this.totalVolumeMoved.toLocaleString()}`);
  }

  createTransaction(data: {
    principalValue: number;
    assetDescription: string;
    proposer: string;
    counterparty: string;
    feePercentage: number;
  }): Transaction {
    const agentFee = data.principalValue * data.feePercentage;
    const txn: Transaction = {
      id: uuidv4(),
      ...data,
      agentFee,
      asset1Status: 'Pending',
      asset2Status: 'Pending',
      status: 'ContractGenerated',
      createdAt: new Date().toISOString()
    };
    this.transactions.set(txn.id, txn);
    console.log(`📝 Contract generated: ${txn.id}`);
    return txn;
  }

  getTransaction(id: string): Transaction | undefined {
    return this.transactions.get(id);
  }

  getAllTransactions(): Transaction[] {
    return Array.from(this.transactions.values());
  }

  deposit(txnId: string, role: 'proposer' | 'counterparty'): Transaction | null {
    const txn = this.transactions.get(txnId);
    if (!txn) return null;

    if (role === 'proposer') {
      txn.asset1Status = 'Deposited';
      console.log(`💰 Asset 1 (${txn.assetDescription}) deposited by ${txn.proposer}`);
    } else {
      txn.asset2Status = 'Deposited';
      console.log(`💰 Asset 2 ($${txn.principalValue.toLocaleString()} cash) deposited by ${txn.counterparty}`);
    }

    if (txn.asset1Status === 'Deposited' && txn.asset2Status === 'Deposited') {
      txn.status = 'InProgress';
    }

    this.transactions.set(txnId, txn);
    return txn;
  }

  release(txnId: string): Transaction | null {
    const txn = this.transactions.get(txnId);
    if (!txn) return null;

    if (txn.asset1Status !== 'Deposited' || txn.asset2Status !== 'Deposited') {
      console.log('❌ Cannot release: Both assets must be deposited first');
      return null;
    }

    // Execute the transfer
    txn.asset1Status = 'Released';
    txn.asset2Status = 'Released';
    txn.status = 'Completed';
    txn.completedAt = new Date().toISOString();

    // Update volume tracker
    this.totalVolumeMoved += txn.principalValue + txn.agentFee;

    // Log the simulated transfer
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('💸 ESCROW RELEASE EXECUTED');
    console.log(`   Principal of $${txn.principalValue.toLocaleString()} transferred to ${txn.counterparty}`);
    console.log(`   Asset "${txn.assetDescription}" transferred to ${txn.counterparty}`);
    console.log(`   Agent Fee of $${txn.agentFee.toLocaleString()} collected by Platform`);
    console.log(`   📈 Total Platform Volume: $${this.totalVolumeMoved.toLocaleString()}`);
    console.log('═══════════════════════════════════════════════════════════════');

    this.transactions.set(txnId, txn);
    return txn;
  }

  getStats(): { totalVolume: number; completedTransactions: number; pendingTransactions: number } {
    const all = this.getAllTransactions();
    return {
      totalVolume: this.totalVolumeMoved,
      completedTransactions: all.filter(t => t.status === 'Completed').length,
      pendingTransactions: all.filter(t => t.status !== 'Completed').length
    };
  }
}

// Singleton instance
export const ledger = new EscrowLedger();
