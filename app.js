/**
 * Clawdi Dashboard - Main Application
 * Fetches status data and renders the dashboard
 */

// Configuration
const CONFIG = {
    DATA_URL: 'data/status.json',
    REFRESH_INTERVAL: 30000, // 30 seconds
    MAX_ACTIVITY_ITEMS: 50
};

// State
let currentData = null;
let refreshTimer = null;
let currentSubagentFilter = 'all';
let currentActivityFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
    startAutoRefresh();
});

// Event Listeners
function setupEventListeners() {
    // Refresh button
    document.getElementById('refresh-btn').addEventListener('click', () => {
        loadData();
    });

    // Subagent filter buttons
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentSubagentFilter = e.target.dataset.filter;
            filterSubagents();
        });
    });

    // Activity filter buttons
    document.querySelectorAll('[data-activity-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('[data-activity-filter]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentActivityFilter = e.target.dataset.activityFilter;
            filterActivities();
        });
    });
}

// Auto-refresh
function startAutoRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(loadData, CONFIG.REFRESH_INTERVAL);
}

// Load data from JSON
async function loadData() {
    try {
        const response = await fetch(CONFIG.DATA_URL + '?t=' + Date.now());
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        currentData = await response.json();
        updateLastUpdated();
        renderDashboard();
    } catch (error) {
        console.error('Failed to load data:', error);
        showError(error.message);
    }
}

// Update last updated timestamp
function updateLastUpdated() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString();
    const dateStr = now.toLocaleDateString();
    document.getElementById('last-updated').textContent = `${dateStr} ${timeStr}`;
}

// Show error state
function showError(message) {
    const errorHtml = `
        <div class="error-state">
            <div class="empty-state-icon">⚠️</div>
            <p>Failed to load dashboard data</p>
            <p style="font-size: 0.85rem; margin-top: 0.5rem;">${message}</p>
            <button class="retry-btn" onclick="loadData()">Try Again</button>
        </div>
    `;
    
    document.getElementById('gateway-status').innerHTML = errorHtml;
    document.getElementById('nodes-list').innerHTML = errorHtml;
    document.getElementById('subagents-list').innerHTML = errorHtml;
    document.getElementById('activity-list').innerHTML = errorHtml;
}

// Render all dashboard components
function renderDashboard() {
    if (!currentData) return;
    
    renderGatewayStatus();
    renderNodes();
    renderSubagents();
    renderActivity();
}

// Render Gateway Status
function renderGatewayStatus() {
    const gateway = currentData.gateway || {};
    const container = document.getElementById('gateway-status');
    
    const statusClass = gateway.status === 'online' ? 'status-online' : 
                       gateway.status === 'warning' ? 'status-warning' : 'status-offline';
    
    const html = `
        <div class="gateway-status-item">
            <span>Gateway Status</span>
            <span class="status-indicator ${statusClass}">${gateway.status || 'Unknown'}</span>
        </div>
        <div class="gateway-status-item">
            <span>Version</span>
            <span class="status-indicator">${gateway.version || 'N/A'}</span>
        </div>
        <div class="gateway-status-item">
            <span>Uptime</span>
            <span class="status-indicator">${formatDuration(gateway.uptime) || 'N/A'}</span>
        </div>
        <div class="gateway-status-item">
            <span>Active Sessions</span>
            <span class="status-indicator">${gateway.activeSessions || 0}</span>
        </div>
    `;
    
    container.innerHTML = html;
}

// Render Connected Nodes
function renderNodes() {
    const nodes = currentData.nodes || [];
    const container = document.getElementById('nodes-list');
    
    if (nodes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📡</div>
                <p>No nodes connected</p>
            </div>
        `;
        return;
    }
    
    const html = nodes.map(node => `
        <div class="node-item">
            <div>
                <div class="node-name">${node.name || 'Unnamed'}</div>
                <div style="font-size: 0.8rem; color: var(--text-secondary);">${node.id || 'No ID'}</div>
            </div>
            <div style="text-align: right;">
                <span class="status-indicator ${node.status === 'online' ? 'status-online' : 'status-offline'}">
                    ${node.status || 'Unknown'}
                </span>
                <div class="node-type" style="margin-top: 0.25rem;">${node.type || 'Unknown'}</div>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

// Render Subagents
function renderSubagents() {
    const subagents = currentData.subagents || [];
    const container = document.getElementById('subagents-list');
    
    // Update stats
    const stats = {
        total: subagents.length,
        running: subagents.filter(s => s.status === 'running').length,
        idle: subagents.filter(s => s.status === 'idle').length,
        error: subagents.filter(s => s.status === 'error').length
    };
    
    document.getElementById('subagent-stats').innerHTML = `
        <span>Total: <span class="stat-count">${stats.total}</span></span>
        <span>Running: <span class="stat-count" style="color: var(--status-running)">${stats.running}</span></span>
        <span>Idle: <span class="stat-count" style="color: var(--status-idle)">${stats.idle}</span></span>
        <span>Error: <span class="stat-count" style="color: var(--status-error)">${stats.error}</span></span>
    `;
    
    if (subagents.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🤖</div>
                <p>No subagents configured</p>
            </div>
        `;
        return;
    }
    
    const html = subagents.map(subagent => {
        const lastActivity = subagent.lastActivity ? formatTimeAgo(new Date(subagent.lastActivity)) : 'Never';
        
        return `
            <div class="subagent-card" data-status="${subagent.status || 'unknown'}">
                <div class="subagent-header">
                    <span class="subagent-name">${subagent.name || 'Unnamed'}</span>
                    <span class="subagent-status ${subagent.status || 'idle'}">${subagent.status || 'idle'}</span>
                </div>
                <div class="subagent-info">
                    <div class="subagent-info-item">
                        <span class="subagent-info-label">ID</span>
                        <span class="subagent-info-value" title="${subagent.id || 'N/A'}">${truncate(subagent.id, 20) || 'N/A'}</span>
                    </div>
                    <div class="subagent-info-item">
                        <span class="subagent-info-label">Type</span>
                        <span class="subagent-info-value">${subagent.type || 'generic'}</span>
                    </div>
                    <div class="subagent-info-item">
                        <span class="subagent-info-label">Tasks</span>
                        <span class="subagent-info-value">${subagent.taskCount || 0} completed</span>
                    </div>
                </div>
                <div class="last-activity">
                    Last activity: ${lastActivity}
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = html;
    filterSubagents();
}

// Filter subagents
function filterSubagents() {
    const cards = document.querySelectorAll('.subagent-card');
    cards.forEach(card => {
        if (currentSubagentFilter === 'all' || card.dataset.status === currentSubagentFilter) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

// Render Activity
function renderActivity() {
    const activities = currentData.recentActivity || [];
    const container = document.getElementById('activity-list');
    
    if (activities.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p>No recent activity</p>
            </div>
        `;
        return;
    }
    
    const html = activities.slice(0, CONFIG.MAX_ACTIVITY_ITEMS).map(activity => {
        const icon = activity.status === 'completed' ? '✅' : 
                    activity.status === 'failed' ? '❌' : '📋';
        
        return `
            <div class="activity-item ${activity.status || 'unknown'}" data-activity-status="${activity.status || 'unknown'}">
                <span class="activity-icon">${icon}</span>
                <div class="activity-content">
                    <div class="activity-title">${activity.description || 'Unknown activity'}</div>
                    <div class="activity-meta">
                        <span class="activity-time">${formatTimeAgo(new Date(activity.timestamp))}</span>
                        <span class="activity-subagent">${activity.subagent || 'Unknown'}</span>
                        ${activity.duration ? `<span>⏱️ ${activity.duration}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = html;
    filterActivities();
}

// Filter activities
function filterActivities() {
    const items = document.querySelectorAll('.activity-item');
    items.forEach(item => {
        if (currentActivityFilter === 'all' || item.dataset.activityStatus === currentActivityFilter) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
}

// Utility Functions

function formatDuration(seconds) {
    if (!seconds || seconds < 0) return 'N/A';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

function formatTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
}

function truncate(str, length) {
    if (!str) return '';
    if (str.length <= length) return str;
    return str.substring(0, length - 3) + '...';
}
