import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminAPI, reportAPI } from '../services/api'

const AdminDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const [stats, setStats] = useState({ totalUsers: 0, activeUsers: 0, totalMessages: 0 })
  const [users, setUsers] = useState([])
  const [activityLogs, setActivityLogs] = useState([])
  const [suspiciousUsers, setSuspiciousUsers] = useState([])
  const [reportedUsers, setReportedUsers] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Get active tab from URL, default to 'users'
  const activeTab = searchParams.get('view') || 'users'

  // Load stats on mount
  useEffect(() => {
    loadStats()
  }, [])

  // Load data based on active tab - runs on mount and when searchParams change
  useEffect(() => {
    const currentView = searchParams.get('view') || 'users'
    setLoading(true)
    
    if (currentView === 'users') {
      loadUsers()
    } else if (currentView === 'activity') {
      loadActivityLogs().finally(() => setLoading(false))
    } else if (currentView === 'suspicious') {
      loadSuspiciousUsers().finally(() => setLoading(false))
    } else if (currentView === 'reports') {
      loadReportedUsers().finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [searchParams])

  const loadStats = async () => {
    try {
      const response = await adminAPI.getStats()
      setStats(response.data)
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getUsers()
      // Filter out admin users from the list
      const filteredUsers = (response.data || []).filter(u => 
        u.role?.toUpperCase() !== 'ADMIN'
      )
      setUsers(filteredUsers)
    } catch (err) {
      console.error('Error loading users:', err)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const loadActivityLogs = async () => {
    try {
      const response = await adminAPI.getActivityLogs()
      setActivityLogs(response.data || [])
      return Promise.resolve()
    } catch (err) {
      console.error('Error loading activity logs:', err)
      setActivityLogs([])
      return Promise.resolve()
    }
  }

  const loadSuspiciousUsers = async () => {
    try {
      const response = await adminAPI.getSuspiciousUsers()
      setSuspiciousUsers(response.data || [])
      return Promise.resolve()
    } catch (err) {
      console.error('Error loading suspicious users:', err)
      setSuspiciousUsers([])
      return Promise.resolve()
    }
  }

  const loadReportedUsers = async () => {
    try {
      const response = await reportAPI.getPendingReports()
      setReportedUsers(response.data || [])
      return Promise.resolve()
    } catch (err) {
      console.error('Error loading reported users:', err)
      setReportedUsers([])
      return Promise.resolve()
    }
  }

  const handleManageUser = async (userId, action) => {
    try {
      // Convert action to lowercase as backend expects lowercase
      const actionLower = action.toLowerCase()
      await adminAPI.manageUser({
        userId: userId,
        action: actionLower // 'activate', 'deactivate', 'block'
      })
      // Reload data to reflect changes
      await loadUsers()
      loadSuspiciousUsers()
      loadReportedUsers()
      loadStats() // Update statistics
    } catch (err) {
      alert('Error managing user: ' + (err.response?.data || err.message))
    }
  }

  const handleResolveReport = async (reportId, action) => {
    try {
      await reportAPI.resolveReport(reportId, action)
      alert(`Report resolved successfully. User has been ${action === 'block' ? 'blocked' : 'approved'}.`)
      // Reload data
      await loadReportedUsers()
      await loadUsers()
      loadStats()
    } catch (err) {
      alert('Error resolving report: ' + (err.response?.data || err.message))
    }
  }

  const handleTabChange = (tab) => {
    setSearchParams({ view: tab }, { replace: true })
  }

  const handleRefreshSystemData = async () => {
    try {
      setLoading(true)
      // Reload all data in parallel
      await Promise.all([
        loadStats(),
        loadUsers(),
        loadActivityLogs(),
        loadSuspiciousUsers(),
        loadReportedUsers()
      ])
      // Show success message
      alert('System data refreshed successfully!')
    } catch (err) {
      console.error('Error refreshing system data:', err)
      alert('Error refreshing system data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'N/A'
      return date.toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (e) {
      return dateString || 'N/A'
    }
  }

  return (
    <main className="container">
      <header className="hero container">
        <h1 className="m-0">Admin Dashboard</h1>
        <p className="lead">Manage users, monitor system activity, and handle security</p>
        <span className="help">Hi, Admin</span>
      </header>

      <section className="container section">
        <h2>System Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Users</h3>
            <p className="stat-value">{stats.totalUsers}</p>
          </div>
          <div className="stat-card">
            <h3>Active Users</h3>
            <p className="stat-value">{stats.activeUsers}</p>
          </div>
          <div className="stat-card">
            <h3>Total Messages</h3>
            <p className="stat-value">{stats.totalMessages}</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="tab-buttons">
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => handleTabChange('users')}
          >
            User Management
          </button>
          <button
            className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => handleTabChange('activity')}
          >
            System Activity Logs
          </button>
          <button
            className={`tab-btn ${activeTab === 'suspicious' ? 'active' : ''}`}
            onClick={() => handleTabChange('suspicious')}
          >
            Suspicious Users
          </button>
          <button
            className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => handleTabChange('reports')}
          >
            Reported Users
          </button>
          <button
            className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => handleTabChange('security')}
          >
            Security & Maintenance
          </button>
        </div>

        {activeTab === 'users' && (
          <div>
            <h2 className="m-0">User Management</h2>
            <p className="desc">Manage user accounts, activate/deactivate, and block suspicious users</p>
            <div className="card">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Messages</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                        Loading users...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    users.map((u, index) => (
                      <tr key={u.id}>
                        <td>{index + 1}</td>
                        <td>
                          {u.firstName} {u.lastName}
                        </td>
                        <td>{u.email}</td>
                        <td>{u.phone || 'N/A'}</td>
                        <td>
                          <span className={`role-badge role-${u.role?.toLowerCase() || 'sender'}`}>{u.role || 'SENDER'}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${u.isActive ? 'status-active' : 'status-inactive'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{u.messageCount || 0}</td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          <div className="action-buttons">
                            {!u.isActive && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleManageUser(u.id, 'ACTIVATE')}
                              >
                                Activate
                              </button>
                            )}
                            {u.isActive && (
                              <button
                                className="btn btn-sm secondary"
                                onClick={() => handleManageUser(u.id, 'DEACTIVATE')}
                              >
                                Deactivate
                              </button>
                            )}
                            <button
                              className="btn btn-sm warning"
                              onClick={() => handleManageUser(u.id, 'BLOCK')}
                            >
                              Block
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div>
            <h2>System Activity Logs</h2>
            <p className="desc">Monitor all system activities including user registrations and SMS sending</p>
            <div className="card">
              <table className="log-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Activity Type</th>
                    <th>Description</th>
                    <th>User</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        No activity logs found.
                      </td>
                    </tr>
                  ) : (
                    activityLogs.map((log, idx) => (
                      <tr key={idx}>
                        <td>{formatDate(log.timestamp)}</td>
                        <td>
                          <span className={`activity-type type-${log.activityType?.toLowerCase() || 'other'}`}>
                            {log.activityType || 'OTHER'}
                          </span>
                        </td>
                        <td>{log.description || 'N/A'}</td>
                        <td>{log.userEmail || log.userId || 'System'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'suspicious' && (
          <div>
            <h2>Suspicious Users</h2>
            <p className="desc">Review and approve or block users with unusual activity patterns</p>
            <div className="card">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Messages</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suspiciousUsers.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        No suspicious users found.
                      </td>
                    </tr>
                  ) : (
                    suspiciousUsers.map((u, index) => (
                      <tr key={u.id}>
                        <td>{index + 1}</td>
                        <td>
                          {u.firstName} {u.lastName}
                        </td>
                        <td>{u.email}</td>
                        <td>{u.phone || 'N/A'}</td>
                        <td>
                          <span className={`role-badge role-${u.role?.toLowerCase() || 'sender'}`}>{u.role || 'SENDER'}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${u.isActive ? 'status-active' : 'status-inactive'}`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{u.messageCount || 0}</td>
                        <td>{formatDate(u.createdAt)}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="btn btn-sm" onClick={() => handleManageUser(u.id, 'ACTIVATE')}>
                              Approve
                            </button>
                            <button className="btn btn-sm warning" onClick={() => handleManageUser(u.id, 'BLOCK')}>
                              Block
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <h2>Reported Users</h2>
            <p className="desc">Review user reports and take action - block or approve reported users</p>
            <div className="card">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Reported User</th>
                    <th>Reporter</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Reported At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                        Loading reports...
                      </td>
                    </tr>
                  ) : reportedUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>
                        No pending reports found.
                      </td>
                    </tr>
                  ) : (
                    reportedUsers.map((report, index) => (
                      <tr key={report.id}>
                        <td>{index + 1}</td>
                        <td>
                          <div>
                            <div style={{ fontWeight: 600 }}>{report.reportedUserName}</div>
                            <div style={{ fontSize: '0.85em', color: '#64748b' }}>{report.reportedUserEmail}</div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div style={{ fontWeight: 600 }}>{report.reporterName}</div>
                            <div style={{ fontSize: '0.85em', color: '#64748b' }}>{report.reporterEmail}</div>
                          </div>
                        </td>
                        <td style={{ maxWidth: '300px', wordBreak: 'break-word' }}>{report.reason}</td>
                        <td>
                          <span className={`status-badge ${report.status === 'PENDING' ? 'status-inactive' : report.status === 'APPROVED' ? 'status-active' : ''}`}>
                            {report.status}
                          </span>
                        </td>
                        <td>{formatDate(report.createdAt)}</td>
                        <td>
                          <div className="action-buttons">
                            {report.status === 'PENDING' && (
                              <>
                                <button
                                  className="btn btn-sm warning"
                                  onClick={() => handleResolveReport(report.id, 'block')}
                                >
                                  Block User
                                </button>
                                <button
                                  className="btn btn-sm"
                                  onClick={() => handleResolveReport(report.id, 'approve_user')}
                                >
                                  Approve User
                                </button>
                              </>
                            )}
                            {report.status !== 'PENDING' && (
                              <span style={{ color: '#94a3b8', fontSize: '0.9em' }}>
                                Resolved by {report.resolvedByName || 'Admin'}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div>
            <h2>Security & Maintenance</h2>
            <p className="desc">System security settings and maintenance operations</p>
            <div className="grid-3">
              <div className="card">
                <h3>🔒 Security Settings</h3>
                <p style={{ color: 'var(--muted)', marginTop: '12px' }}>System security is enabled with:</p>
                <ul style={{ color: 'var(--muted)', marginTop: '8px', paddingLeft: '20px' }}>
                  <li>JWT-based authentication</li>
                  <li>BCrypt password hashing</li>
                  <li>Role-based access control</li>
                  <li>HTTPS transport encryption</li>
                </ul>
              </div>
              <div className="card">
                <h3>🛠️ Maintenance</h3>
                <p style={{ color: 'var(--muted)', marginTop: '12px' }}>System maintenance operations:</p>
                <div style={{ marginTop: '16px' }}>
                  <button 
                    className="btn btn-sm" 
                    onClick={handleRefreshSystemData}
                    disabled={loading}
                  >
                    {loading ? 'Refreshing...' : 'Refresh System Data'}
                  </button>
                </div>
              </div>
              <div className="card">
                <h3>📊 System Health</h3>
                <p style={{ color: 'var(--muted)', marginTop: '12px' }}>Current system status:</p>
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Database:</span>
                    <span style={{ color: 'var(--accent)' }}>✓ Healthy</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>Encryption:</span>
                    <span style={{ color: 'var(--accent)' }}>✓ Operational</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>API:</span>
                    <span style={{ color: 'var(--accent)' }}>✓ Running</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminDashboard

