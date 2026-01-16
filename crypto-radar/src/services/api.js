const API_BASE_URL = 'http://localhost:8080';

// Watchlist API
export const watchlistApi = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/api/watchlist`);
    if (!response.ok) throw new Error('Failed to fetch watchlist');
    return response.json();
  },

  getByAddress: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/watchlist/${address}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch address');
    }
    return response.json();
  },

  add: async (address) => {
    // Bu işlem uzun sürebilir (Alchemy API'den veri çekiyor)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 dakika timeout
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/watchlist/add?address=${encodeURIComponent(address)}`, {
        method: 'POST',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error('Failed to add address');
      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - Alchemy API may be slow');
      }
      throw error;
    }
  },

  remove: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/watchlist/remove?address=${encodeURIComponent(address)}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to remove address');
    return response.json();
  },
};

// Fraud Detection API
export const fraudApi = {
  check: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/fraud/check?address=${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error('Failed to check fraud');
    return response.json();
  },
};

// Fraud History API
export const fraudHistoryApi = {
  getAll: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE_URL}/api/fraud-history?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch fraud history');
    return response.json();
  },

  getByAddress: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/fraud-history/address/${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error('Failed to fetch address history');
    return response.json();
  },

  getFraudulent: async () => {
    const response = await fetch(`${API_BASE_URL}/api/fraud-history/fraudulent`);
    if (!response.ok) throw new Error('Failed to fetch fraudulent');
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/api/fraud-history/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  getRecentTransactions: async (limit = 20) => {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/transactions/recent?limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  },

  getTransactionsByAddress: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/transactions/by-address?address=${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  },

  getAllTransactionsByAddress: async (address) => {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/transactions/all-by-address?address=${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error('Failed to fetch all transactions');
    return response.json();
  },

  getTopAddresses: async (limit = 10) => {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/addresses/top?limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch addresses');
    return response.json();
  },
};

// Transactions API
export const transactionsApi = {
  getNative: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/native`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  },

  getBlocks: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1`);
    if (!response.ok) throw new Error('Failed to fetch blocks');
    return response.json();
  },
};

// Utility functions

// Wei'den ETH'e çevirir (transaction value'ları için - wei cinsinden gelen değerler)
export const formatEther = (wei) => {
  if (!wei || wei === '0' || wei === 0) return '0';
  
  // BigInteger string olarak gelebilir
  let weiStr = String(wei);
  
  // Çok büyük sayılar için BigInt kullan
  try {
    const weiBigInt = BigInt(weiStr);
    const etherBigInt = weiBigInt / BigInt(10 ** 18);
    const remainder = weiBigInt % BigInt(10 ** 18);
    
    // Tam kısım
    const wholePart = Number(etherBigInt);
    // Ondalık kısım (18 hane precision)
    const decimalPart = Number(remainder) / 1e18;
    
    const ether = wholePart + decimalPart;
    
    if (ether === 0) return '0';
    // Küçük değerleri tam göster - scientific notation kullanma
    if (ether < 0.000001) {
      // Tüm anlamlı rakamları göster
      return ether.toFixed(18).replace(/\.?0+$/, '');
    }
    if (ether < 1) return ether.toFixed(8).replace(/\.?0+$/, '');
    if (ether < 1000) return ether.toFixed(6).replace(/\.?0+$/, '');
    return ether.toFixed(4).replace(/\.?0+$/, '');
  } catch (e) {
    // Fallback: normal Number kullan
    const ether = Number(wei) / 1e18;
    if (isNaN(ether) || ether === 0) return '0';
    if (ether < 0.000001) {
      return ether.toFixed(18).replace(/\.?0+$/, '');
    }
    if (ether < 1) return ether.toFixed(8).replace(/\.?0+$/, '');
    if (ether < 1000) return ether.toFixed(6).replace(/\.?0+$/, '');
    return ether.toFixed(4).replace(/\.?0+$/, '');
  }
};

// Zaten ETH cinsinden olan değerleri formatlar (balance, totalEtherSent, totalEtherReceived için)
// Alchemy API ETH cinsinden döndürüyor, wei değil
export const formatEthBalance = (eth) => {
  if (!eth || eth === '0' || eth === 0) return '0';

  const value = Number(eth);
  if (isNaN(value) || value === 0) return '0';

  // Küçük değerleri tam göster
  if (Math.abs(value) < 0.000001) {
    return value.toFixed(18).replace(/\.?0+$/, '');
  }
  if (Math.abs(value) < 1) return value.toFixed(8).replace(/\.?0+$/, '');
  if (Math.abs(value) < 1000) return value.toFixed(6).replace(/\.?0+$/, '');
  return value.toFixed(4).replace(/\.?0+$/, '');
};

export const formatAddress = (address, chars = 6) => {
  if (!address) return '';
  return `${address.substring(0, chars)}...${address.substring(address.length - 4)}`;
};

export const formatNumber = (num, decimals = 2) => {
  if (!num) return '0';
  return Number(num).toLocaleString('en-US', { maximumFractionDigits: decimals });
};

export const formatGwei = (wei) => {
  if (!wei) return '0';
  return (Number(wei) / 1e9).toFixed(2);
};

export const timeAgo = (timestamp) => {
  if (!timestamp) return '';
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};
