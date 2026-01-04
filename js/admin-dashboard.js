import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
    collection, 
    query, 
    orderBy, 
    getDocs,
    doc,
    getDoc,
    updateDoc,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

let currentUser = null;
let allIssues = [];
let selectedFilter = 'all';

onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (!userDoc.exists() || userDoc.data().role !== 'admin') {
            window.location.href = '/user.html';
            return;
        }
        
        await loadUserData();
        await loadAllIssues();
    } else {
        window.location.href = '/auth.html';
    }
});

async function loadUserData() {
    try {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
            const userData = userDoc.data();
            document.getElementById('welcomeName').textContent = userData.name;
            document.querySelectorAll('.user-name').forEach(el => {
                el.textContent = userData.name;
            });
            document.querySelectorAll('.user-email').forEach(el => {
                el.textContent = userData.email;
            });
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

async function loadAllIssues() {
    try {
        const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
        
        onSnapshot(q, async (snapshot) => {
            allIssues = [];
            
            for (const docSnap of snapshot.docs) {
                const issueData = docSnap.data();
                const userDoc = await getDoc(doc(db, 'users', issueData.userId));
                const userName = userDoc.exists() ? userDoc.data().name : 'Unknown';
                
                allIssues.push({
                    id: docSnap.id,
                    ...issueData,
                    reporterName: userName
                });
            }
            
            updateDashboardStats();
            updateAffectedAreas();
            updateCategoryChart();
            updateRecentIssues();
            displayIssuesTable();
            updateAnalytics();
        });
    } catch (error) {
        console.error('Error loading issues:', error);
    }
}

function updateDashboardStats() {
    const total = allIssues.length;
    const pending = allIssues.filter(i => i.status === 'pending').length;
    const inProgress = allIssues.filter(i => i.status === 'in-progress').length;
    const resolved = allIssues.filter(i => i.status === 'resolved').length;
    
    document.getElementById('totalIssues').textContent = total;
    document.getElementById('pendingIssues').textContent = pending;
    document.getElementById('progressIssues').textContent = inProgress;
    document.getElementById('resolvedIssues').textContent = resolved;
}

function updateAffectedAreas() {
    const areaMap = {};
    
    allIssues.forEach(issue => {
        if (issue.location) {
            const area = issue.location.split(',')[0].trim();
            areaMap[area] = (areaMap[area] || 0) + 1;
        }
    });
    
    const sortedAreas = Object.entries(areaMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    const container = document.getElementById('affectedAreas');
    
    if (sortedAreas.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-tertiary);">No data available</p>';
        return;
    }
    
    container.innerHTML = sortedAreas.map(([area, count]) => `
        <div class="area-item">
            <span class="area-name">${area}</span>
            <span class="area-count">
                <span class="area-badge">${count}</span>
                issues
            </span>
        </div>
    `).join('');
}

function updateCategoryChart() {
    const categoryMap = {};
    
    allIssues.forEach(issue => {
        categoryMap[issue.category] = (categoryMap[issue.category] || 0) + 1;
    });
    
    const total = allIssues.length || 1;
    const container = document.getElementById('categoryChart');
    
    if (Object.keys(categoryMap).length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-tertiary);">No data available</p>';
        return;
    }
    
    container.innerHTML = Object.entries(categoryMap)
        .sort((a, b) => b[1] - a[1])
        .map(([category, count]) => {
            const percentage = Math.round((count / total) * 100);
            return `
                <div class="chart-bar">
                    <div class="chart-bar-header">
                        <span class="chart-bar-label">${formatCategory(category)}</span>
                        <span class="chart-bar-value">${count} (${percentage}%)</span>
                    </div>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        })
        .join('');
}

function updateRecentIssues() {
    const recentPending = allIssues
        .filter(i => i.status === 'pending')
        .slice(0, 5);
    
    const container = document.getElementById('recentIssues');
    
    if (recentPending.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-tertiary); padding: 2rem;">No pending issues</p>';
        return;
    }
    
    container.innerHTML = recentPending.map(issue => `
        <div class="recent-issue-item" onclick="viewIssueDetails('${issue.id}')">
            <div class="issue-priority priority-${issue.priority}"></div>
            <div class="issue-details">
                <div class="issue-title">${issue.title}</div>
                <div class="issue-meta">
                    <span>${getCategoryIcon(issue.category)} ${formatCategory(issue.category)}</span>
                    <span>👤 ${issue.reporterName}</span>
                    <span>📅 ${formatDate(issue.createdAt)}</span>
                </div>
            </div>
            <div class="status-badge status-${issue.status}">${formatStatus(issue.status)}</div>
            <button class="quick-view-btn" onclick="event.stopPropagation(); viewIssueDetails('${issue.id}')">
                View Details
            </button>
        </div>
    `).join('');
}

function displayIssuesTable() {
    let filteredIssues = allIssues;
    if (selectedFilter !== 'all') {
        filteredIssues = allIssues.filter(i => i.status === selectedFilter);
    }
    
    const searchTerm = document.getElementById('searchIssues')?.value.toLowerCase() || '';
    if (searchTerm) {
        filteredIssues = filteredIssues.filter(i => 
            i.title.toLowerCase().includes(searchTerm) ||
            i.description.toLowerCase().includes(searchTerm) ||
            i.category.toLowerCase().includes(searchTerm)
        );
    }
    
    const tbody = document.getElementById('issuesTableBody');
    
    if (filteredIssues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem;">No issues found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredIssues.map(issue => `
        <tr>
            <td>#${issue.id.substring(0, 8)}</td>
            <td>${issue.title}</td>
            <td>${formatCategory(issue.category)}</td>
            <td><span class="status-badge status-${issue.status}">${formatStatus(issue.status)}</span></td>
            <td>${formatPriority(issue.priority)}</td>
            <td>${issue.reporterName}</td>
            <td>${formatDate(issue.createdAt)}</td>
            <td>
                <div class="table-actions">
                    <button class="table-btn btn-view" onclick="viewIssueDetails('${issue.id}')">View</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateAnalytics() {
    const total = allIssues.length || 1;
    const resolved = allIssues.filter(i => i.status === 'resolved').length;
    const resolutionRate = Math.round((resolved / total) * 100);
    
    document.getElementById('resolutionRate').textContent = `${resolutionRate}%`;
    document.getElementById('resolutionProgress').style.width = `${resolutionRate}%`;
    
    const resolvedIssues = allIssues.filter(i => i.status === 'resolved');
    if (resolvedIssues.length > 0) {
        const avgTime = calculateAverageResolutionTime(resolvedIssues);
        document.getElementById('avgResolutionTime').textContent = avgTime;
    } else {
        document.getElementById('avgResolutionTime').textContent = 'N/A';
    }
    
    const uniqueUsers = new Set(allIssues.map(i => i.userId)).size;
    document.getElementById('activeUsers').textContent = uniqueUsers;
    
    updateTopCategories();
    updatePriorityDistribution();
}

function calculateAverageResolutionTime(resolvedIssues) {
    let totalDays = 0;
    let count = 0;
    
    resolvedIssues.forEach(issue => {
        if (issue.resolvedAt) {
            const created = new Date(issue.createdAt);
            const resolved = new Date(issue.resolvedAt);
            const days = Math.floor((resolved - created) / (1000 * 60 * 60 * 24));
            totalDays += days;
            count++;
        }
    });
    
    return count > 0 ? Math.round(totalDays / count) : 0;
}

function updateTopCategories() {
    const categoryMap = {};
    
    allIssues.forEach(issue => {
        categoryMap[issue.category] = (categoryMap[issue.category] || 0) + 1;
    });
    
    const sortedCategories = Object.entries(categoryMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    const container = document.getElementById('topCategories');
    
    container.innerHTML = sortedCategories.map(([category, count]) => `
        <div class="breakdown-item">
            <span class="breakdown-label">${getCategoryIcon(category)} ${formatCategory(category)}</span>
            <span class="breakdown-value">${count}</span>
        </div>
    `).join('');
}

function updatePriorityDistribution() {
    const priorityMap = {};
    
    allIssues.forEach(issue => {
        priorityMap[issue.priority] = (priorityMap[issue.priority] || 0) + 1;
    });
    
    const container = document.getElementById('priorityDistribution');
    
    const priorities = ['critical', 'high', 'medium', 'low'];
    container.innerHTML = priorities
        .filter(p => priorityMap[p])
        .map(priority => `
            <div class="breakdown-item">
                <span class="breakdown-label">${formatPriority(priority)}</span>
                <span class="breakdown-value">${priorityMap[priority] || 0}</span>
            </div>
        `)
        .join('');
}

window.viewIssueDetails = function(issueId) {
    const issue = allIssues.find(i => i.id === issueId);
    if (!issue) return;
    
    const modal = document.getElementById('issueModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="issue-management">
            <div class="issue-info">
                <div class="issue-section">
                    <h4>Issue Details</h4>
                    <p><strong>Title:</strong> ${issue.title}</p>
                    <p><strong>Description:</strong> ${issue.description}</p>
                    <p><strong>Category:</strong> ${getCategoryIcon(issue.category)} ${formatCategory(issue.category)}</p>
                    <p><strong>Priority:</strong> ${formatPriority(issue.priority)}</p>
                    <p><strong>Location:</strong> 📍 ${issue.location || 'Not specified'}</p>
                    <p><strong>Reported by:</strong> ${issue.reporterName}</p>
                    <p><strong>Submitted:</strong> ${formatDate(issue.createdAt)}</p>
                </div>
                
                ${issue.aiSummary ? `
                <div class="issue-section">
                    <h4>AI Summary</h4>
                    <p>${issue.aiSummary}</p>
                </div>
                ` : ''}
                
                ${issue.photoURL ? `
                <div class="issue-section">
                    <h4>Photo Evidence</h4>
                    <img src="${issue.photoURL}" alt="Issue photo" class="issue-photo">
                </div>
                ` : ''}
            </div>
            
            <div class="issue-actions">
                <div class="action-group">
                    <h4>Update Status</h4>
                    <select id="statusUpdate" class="form-group">
                        <option value="pending" ${issue.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="in-progress" ${issue.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                        <option value="resolved" ${issue.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                    <button class="btn-primary btn-full mt-2" onclick="updateIssueStatus('${issue.id}')">
                        Update Status
                    </button>
                </div>
                
                <div class="action-group">
                    <h4>Admin Remarks</h4>
                    <textarea id="adminRemarks" rows="4" style="width: 100%; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-md); background-color: var(--bg-primary); color: var(--text-primary);">${issue.adminRemarks || ''}</textarea>
                    <button class="btn-secondary btn-full mt-2" onclick="saveAdminRemarks('${issue.id}')">
                        Save Remarks
                    </button>
                </div>
                
                <div class="action-group">
                    <h4>Current Status</h4>
                    <div class="status-badge status-${issue.status}" style="display: inline-flex; margin-bottom: 0.5rem;">
                        ${getStatusIcon(issue.status)} ${formatStatus(issue.status)}
                    </div>
                    <p style="font-size: 0.875rem; color: var(--text-secondary);">
                        Last updated: ${formatDate(issue.updatedAt || issue.createdAt)}
                    </p>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
};

window.updateIssueStatus = async function(issueId) {
    const newStatus = document.getElementById('statusUpdate').value;
    
    try {
        const updateData = {
            status: newStatus,
            updatedAt: new Date().toISOString()
        };
        
        if (newStatus === 'resolved' && !allIssues.find(i => i.id === issueId).resolvedAt) {
            updateData.resolvedAt = new Date().toISOString();
        }
        
        await updateDoc(doc(db, 'issues', issueId), updateData);
        alert('Status updated successfully!');
        closeIssueModal();
    } catch (error) {
        console.error('Error updating status:', error);
        alert('Error updating status. Please try again.');
    }
};

window.saveAdminRemarks = async function(issueId) {
    const remarks = document.getElementById('adminRemarks').value;
    
    try {
        await updateDoc(doc(db, 'issues', issueId), {
            adminRemarks: remarks,
            updatedAt: new Date().toISOString()
        });
        alert('Remarks saved successfully!');
        closeIssueModal();
    } catch (error) {
        console.error('Error saving remarks:', error);
        alert('Error saving remarks. Please try again.');
    }
};

window.closeIssueModal = function() {
    document.getElementById('issueModal').classList.remove('active');
};

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.getAttribute('href').substring(1);
        showSection(section);
        
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
    });
});

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    
    const sectionMap = {
        'dashboard': 'dashboardSection',
        'all-issues': 'allIssuesSection',
        'analytics': 'analyticsSection'
    };
    
    const sectionId = sectionMap[section];
    if (sectionId) {
        document.getElementById(sectionId).style.display = 'block';
    }
    
    const titleMap = {
        'dashboard': 'Admin Dashboard',
        'all-issues': 'All Issues',
        'analytics': 'Analytics'
    };
    
    document.getElementById('pageTitle').textContent = titleMap[section] || 'Admin Dashboard';
}

document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedFilter = tab.dataset.filter;
        displayIssuesTable();
    });
});

const searchInput = document.getElementById('searchIssues');
if (searchInput) {
    searchInput.addEventListener('input', () => {
        displayIssuesTable();
    });
}

document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('active');
});

document.getElementById('sidebarClose').addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('active');
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
        await signOut(auth);
        window.location.href = '/index.html';
    } catch (error) {
        console.error('Logout error:', error);
    }
});

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    
    return date.toLocaleDateString();
}

function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'in-progress': 'In Progress',
        'resolved': 'Resolved'
    };
    return statusMap[status] || status;
}

function getStatusIcon(status) {
    const iconMap = {
        'pending': '⏳',
        'in-progress': '🔄',
        'resolved': '✅'
    };
    return iconMap[status] || '📋';
}

function formatCategory(category) {
    const categoryMap = {
        'roads': 'Roads & Infrastructure',
        'water': 'Water Supply',
        'electricity': 'Electricity',
        'garbage': 'Waste Management',
        'safety': 'Public Safety',
        'parks': 'Parks & Recreation',
        'other': 'Other'
    };
    return categoryMap[category] || category;
}

function getCategoryIcon(category) {
    const iconMap = {
        'roads': '🛣️',
        'water': '💧',
        'electricity': '⚡',
        'garbage': '🗑️',
        'safety': '🚨',
        'parks': '🌳',
        'other': '📌'
    };
    return iconMap[category] || '📌';
}

function formatPriority(priority) {
    const priorityMap = {
        'low': '🟢 Low',
        'medium': '🟡 Medium',
        'high': '🟠 High',
        'critical': '🔴 Critical'
    };
    return priorityMap[priority] || priority;
}
