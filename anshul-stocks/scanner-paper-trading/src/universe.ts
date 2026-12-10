/**
 * Scout universe: liquid NSE stocks only.
 * ~60 names across sectors — large/mid-caps with daily volumes that can
 * absorb a Rs 50,000 leveraged intraday position and let it exit cleanly.
 * This is a starting list, not a recommendation. Penny / illiquid names
 * are deliberately absent; the Trap Detector rejects them anyway if added.
 */
export interface UniverseEntry {
  symbol: string;
  name: string;
  sector: string;
}

export const UNIVERSE: UniverseEntry[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking' },
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking' },
  { symbol: 'AXISBANK', name: 'Axis Bank', sector: 'Banking' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'Financials' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT' },
  { symbol: 'INFY', name: 'Infosys', sector: 'IT' },
  { symbol: 'HCLTECH', name: 'HCL Technologies', sector: 'IT' },
  { symbol: 'WIPRO', name: 'Wipro', sector: 'IT' },
  { symbol: 'TECHM', name: 'Tech Mahindra', sector: 'IT' },
  { symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', sector: 'Auto' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Auto' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Auto' },
  { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto', sector: 'Auto' },
  { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp', sector: 'Auto' },
  { symbol: 'LT', name: 'Larsen & Toubro', sector: 'Infra' },
  { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', sector: 'Cement' },
  { symbol: 'TATASTEEL', name: 'Tata Steel', sector: 'Metals' },
  { symbol: 'SAIL', name: 'Steel Authority of India', sector: 'Metals' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries', sector: 'Metals' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel', sector: 'Metals' },
  { symbol: 'COALINDIA', name: 'Coal India', sector: 'Mining' },
  { symbol: 'NTPC', name: 'NTPC', sector: 'Power' },
  { symbol: 'POWERGRID', name: 'Power Grid Corp', sector: 'Power' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy' },
  { symbol: 'IOC', name: 'Indian Oil Corp', sector: 'Energy' },
  { symbol: 'BPCL', name: 'Bharat Petroleum', sector: 'Energy' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', sector: 'Pharma' },
  { symbol: 'DRREDDY', name: "Dr. Reddy's Laboratories", sector: 'Pharma' },
  { symbol: 'CIPLA', name: 'Cipla', sector: 'Pharma' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'FMCG' },
  { symbol: 'ITC', name: 'ITC', sector: 'FMCG' },
  { symbol: 'NESTLEIND', name: 'Nestle India', sector: 'FMCG' },
  { symbol: 'DABUR', name: 'Dabur India', sector: 'FMCG' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom' },
  { symbol: 'INDIGO', name: 'InterGlobe Aviation', sector: 'Aviation' },
  { symbol: 'IRCTC', name: 'IRCTC', sector: 'Travel' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics', sector: 'Defence' },
  { symbol: 'BEL', name: 'Bharat Electronics', sector: 'Defence' },
  { symbol: 'TRENT', name: 'Trent', sector: 'Retail' },
  { symbol: 'DMART', name: 'Avenue Supermarts', sector: 'Retail' },
  { symbol: 'ZOMATO', name: 'Eternal (Zomato)', sector: 'Consumer' },
  { symbol: 'TRIDENT', name: 'Trident Ltd', sector: 'Textiles' },
  { symbol: 'TATAPOWER', name: 'Tata Power', sector: 'Power' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', sector: 'Infra' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports', sector: 'Infra' },
  { symbol: 'DLF', name: 'DLF', sector: 'Realty' },
  { symbol: 'GODREJPROP', name: 'Godrej Properties', sector: 'Realty' },
  { symbol: 'SRF', name: 'SRF', sector: 'Chemicals' },
  { symbol: 'PIDILITIND', name: 'Pidilite Industries', sector: 'Chemicals' },
  { symbol: 'EICHERMOT', name: 'Eicher Motors', sector: 'Auto' },
  { symbol: 'TVSMOTOR', name: 'TVS Motor', sector: 'Auto' },
  { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals', sector: 'Healthcare' },
  { symbol: 'MAXHEALTH', name: 'Max Healthcare', sector: 'Healthcare' },
  { symbol: 'INDHOTEL', name: 'Indian Hotels', sector: 'Hospitality' },
  { symbol: 'HFCL', name: 'HFCL', sector: 'Telecom' },
  { symbol: 'SUZLON', name: 'Suzlon Energy', sector: 'Power' },
];
