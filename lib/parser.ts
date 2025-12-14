export interface ParsedIntent {
    principalValue: number;
    assetDescription: string;
    counterparty: string;
    feePercentage: number;
    isValid: boolean;
    errors: string[];
}

export function parseIntent(input: string): ParsedIntent {
    const result: ParsedIntent = {
        principalValue: 0,
        assetDescription: '',
        counterparty: '',
        feePercentage: 0.01, // Default 1%
        isValid: false,
        errors: []
    };

    // Extract dollar amount (principal value)
    // Matches: $20,000 or $20000 or $20,000.00 or 20000 dollars or $20k
    const moneyPatterns = [
        /\$\s*([\d,]+(?:\.\d{2})?)\s*(?:k|K)/,           // $20k format
        /\$\s*([\d,]+(?:\.\d{2})?)/,                     // $20,000 format
        /([\d,]+(?:\.\d{2})?)\s*(?:dollars?|usd)/i,      // 20000 dollars format
        /worth\s*\$?\s*([\d,]+(?:\.\d{2})?)/i,           // worth $20,000
        /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:cash|for)/i   // 20000 cash/for
    ];

    for (const pattern of moneyPatterns) {
        const match = input.match(pattern);
        if (match) {
            let valueStr = match[1].replace(/,/g, '');
            let value = parseFloat(valueStr);

            // Handle k/K suffix (thousands)
            if (pattern.source.includes('k|K') && match[0].match(/k/i)) {
                value *= 1000;
            }

            if (!isNaN(value) && value > 0) {
                result.principalValue = value;
                break;
            }
        }
    }

    if (!result.principalValue) {
        result.errors.push('Could not parse principal value. Please include a dollar amount (e.g., $20,000).');
    }

    // Extract counterparty (@ handle or "the counterparty is X" or "with X")
    const counterpartyPatterns = [
        /@(\w+)/,                                         // @Alice
        /counterparty\s+(?:is\s+)?@?(\w+)/i,             // counterparty is Alice
        /with\s+@?(\w+)/i,                                // with Alice
        /to\s+@?(\w+)/i,                                  // to Alice
        /party\s+(?:is\s+)?@?(\w+)/i                     // party is Alice
    ];

    for (const pattern of counterpartyPatterns) {
        const match = input.match(pattern);
        if (match) {
            result.counterparty = match[1];
            break;
        }
    }

    if (!result.counterparty) {
        result.errors.push('Could not identify counterparty. Use @handle or specify "counterparty is [name]".');
    }

    // Extract fee percentage
    // Matches: 1%, 1.5%, 0.01 fee, 1 percent
    const feePatterns = [
        /([\d.]+)\s*%\s*(?:fee|commission)?/i,           // 1% or 1.5% fee
        /fee\s*(?:of\s*)?([\d.]+)\s*%/i,                 // fee of 1%
        /([\d.]+)\s*percent/i,                            // 1 percent
        /commission\s*(?:of\s*)?([\d.]+)\s*%/i           // commission of 1%
    ];

    for (const pattern of feePatterns) {
        const match = input.match(pattern);
        if (match) {
            const feeValue = parseFloat(match[1]);
            if (!isNaN(feeValue) && feeValue > 0) {
                // If value is greater than 1, assume it's a percentage (e.g., 1 = 1%)
                result.feePercentage = feeValue > 1 ? feeValue / 100 : (feeValue < 0.5 ? feeValue : feeValue / 100);
                break;
            }
        }
    }

    // Extract asset description
    // Common patterns for describing the asset
    const assetPatterns = [
        /exchange\s+(?:a\s+)?(.+?)\s+(?:worth|for|valued)/i,     // exchange a unique NFT worth
        /(?:sell|trade|swap)\s+(?:a\s+)?(.+?)\s+(?:worth|for)/i, // sell a rare painting worth
        /(?:my|a|an)\s+(.+?)\s+worth/i,                           // my unique NFT worth
        /exchange\s+(?:a\s+)?(.+?)\s+for\s+\$/i,                  // exchange a NFT for $
    ];

    for (const pattern of assetPatterns) {
        const match = input.match(pattern);
        if (match) {
            result.assetDescription = match[1].trim();
            break;
        }
    }

    // Fallback: try to extract noun phrases that might describe assets
    if (!result.assetDescription) {
        const assetKeywords = [
            'nft', 'token', 'art', 'painting', 'collectible', 'watch',
            'car', 'property', 'domain', 'rights', 'license', 'asset',
            'collection', 'rare', 'unique', 'vintage', 'digital'
        ];

        const words = input.toLowerCase().split(/\s+/);
        for (let i = 0; i < words.length; i++) {
            for (const keyword of assetKeywords) {
                if (words[i].includes(keyword)) {
                    // Capture surrounding context
                    const start = Math.max(0, i - 2);
                    const end = Math.min(words.length, i + 3);
                    result.assetDescription = words.slice(start, end).join(' ');
                    break;
                }
            }
            if (result.assetDescription) break;
        }
    }

    if (!result.assetDescription) {
        result.assetDescription = 'Unspecified Asset';
    }

    // Validate
    result.isValid = result.errors.length === 0 && result.principalValue > 0 && result.counterparty !== '';

    return result;
}

// Helper function to format currency
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}
