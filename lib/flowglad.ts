import { FlowgladServer } from '@flowglad/nextjs/server';

// Customer lookup for escrow participants
// In production, this would use your database
const customers: Record<string, { email: string; name: string }> = {
  'You': { email: 'proposer@dnea.demo', name: 'You (Proposer)' },
  'Alice': { email: 'alice@dnea.demo', name: 'Alice' },
  'Bob': { email: 'bob@dnea.demo', name: 'Bob' },
  'Charlie': { email: 'charlie@dnea.demo', name: 'Charlie' },
  // Seeded transaction participants
  'Marcus': { email: 'marcus@dnea.demo', name: 'Marcus' },
  'Elena': { email: 'elena@dnea.demo', name: 'Elena' },
  'David': { email: 'david@dnea.demo', name: 'David' },
  'Sarah': { email: 'sarah@dnea.demo', name: 'Sarah' },
  'Alex': { email: 'alex@dnea.demo', name: 'Alex' },
  'Jordan': { email: 'jordan@dnea.demo', name: 'Jordan' },
  'Nina': { email: 'nina@dnea.demo', name: 'Nina' },
  'Carlos': { email: 'carlos@dnea.demo', name: 'Carlos' },
  'Liam': { email: 'liam@dnea.demo', name: 'Liam' },
  'Mia': { email: 'mia@dnea.demo', name: 'Mia' },
};

export const flowglad = (customerExternalId: string) => {
  return new FlowgladServer({
    customerExternalId,
    getCustomerDetails: async (customerId: string) => {
      // Look up customer in our mock database
      const customer = customers[customerId];
      
      if (!customer) {
        // Create a default customer if not found
        return {
          email: `${customerId.toLowerCase().replace(/\s+/g, '.')}@dnea.demo`,
          name: customerId,
        };
      }
      
      return customer;
    },
  });
};
