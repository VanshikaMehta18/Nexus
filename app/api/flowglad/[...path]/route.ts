import { nextRouteHandler } from '@flowglad/nextjs/server';
import { flowglad } from '@/lib/flowglad';
import { cookies } from 'next/headers';

// Get customer ID from cookies or use default
async function getCustomerExternalId(): Promise<string> {
    const cookieStore = await cookies();
    const customerId = cookieStore.get('dnea_customer_id')?.value;

    // Default to 'You' (Proposer) if no customer set
    return customerId || 'You';
}

export const { GET, POST } = nextRouteHandler({
    flowglad,
    getCustomerExternalId: async () => {
        return await getCustomerExternalId();
    },
});
