import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiTrendingUp, FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar.jsx';
import api from '../../utils/api.js';

const WorkerBalance = () => {
  const [balanceData, setBalanceData] = useState({
    total: 0,
    pending: 0,
    withdrawn: 0,
    transactions: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const response = await api.get('/worker/balance');
      
      if (response.data.success) {
        setBalanceData(response.data.data);
        toast.success('Balance loaded successfully');
      } else {
        toast.error('Failed to load balance');
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast.error(error.message || 'Failed to load balance');
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    return type === 'credit' ? (
      <div style={{ 
        width: '40px', 
        height: '40px', 
        borderRadius: '50%', 
        background: 'rgba(16, 185, 129, 0.2)',
        color: 'var(--success)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem'
      }}>
        <FiTrendingUp />
      </div>
    ) : (
      <div style={{ 
        width: '40px', 
        height: '40px', 
        borderRadius: '50%', 
        background: 'rgba(239, 68, 68, 0.2)',
        color: 'var(--error)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem'
      }}>
        <FiDownload />
      </div>
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="flex flex-col justify-center items-center min-h-[60vh]">
            <div className="loading-spinner"></div>
            <p className="mt-4">Loading balance...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Balance & Earnings</h1>
          <p className="page-subtitle">Track your earnings and transaction history</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FiDollarSign />
            </div>
            <div className="stat-value">₹{balanceData.total}</div>
            <div className="stat-label">Total Earnings</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <FiDollarSign />
            </div>
            <div className="stat-value">₹{balanceData.pending}</div>
            <div className="stat-label">Pending Balance</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <FiDownload />
            </div>
            <div className="stat-value">₹{balanceData.withdrawn}</div>
            <div className="stat-label">Withdrawn</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Transaction History</h2>
            <p className="card-subtitle">All your earnings and withdrawals</p>
          </div>
          <div className="card-body">
            {balanceData.transactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">💰</div>
                <h3 className="empty-title">No Transactions</h3>
                <p className="empty-text">You don't have any transactions yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {balanceData.transactions.map((transaction) => (
                  <div 
                    key={transaction.id} 
                    style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      background: 'var(--off-white)',
                      borderRadius: '10px',
                      border: '1px solid var(--gray-light)'
                    }}
                  >
                    {getTransactionIcon(transaction.type)}
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                        {transaction.description}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                        {transaction.date ? new Date(transaction.date).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        fontSize: '1.1rem', 
                        fontWeight: '700',
                        color: transaction.type === 'credit' ? 'var(--success)' : 'var(--error)'
                      }}>
                        {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount}
                      </div>
                      <div style={{ fontSize: '0.85rem' }}>
                        <span className={`badge ${
                          transaction.status === 'completed' ? 'badge-success' : 
                          transaction.status === 'pending' ? 'badge-warning' : 'badge-info'
                        }`}>
                          {transaction.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {balanceData.pending > 0 && (
          <div className="card mt-3" style={{
            background: 'linear-gradient(135deg, rgba(13, 115, 119, 0.1), rgba(20, 255, 236, 0.1))',
            borderLeft: '4px solid var(--primary)'
          }}>
            <div className="card-body">
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>💡 Withdrawal Information</h3>
              <p style={{ color: 'var(--gray)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
                You have ₹{balanceData.pending} available for withdrawal. Withdrawals are processed within 2-3 business days.
                Contact admin to initiate a withdrawal.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default WorkerBalance;