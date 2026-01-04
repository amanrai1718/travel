import { auth, db, storage } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
    collection, 
    addDoc, 
    query, 
    where, 
    orderBy, 
    getDocs,
    doc,
    getDoc,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY';
let currentUser = null;
let userReports = [];
let selectedFilter = 'all';

onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        await loadUserData();
        await loadUserReports();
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

async function loadUserReports() {
    try {
        const q = query(
            collection(db, 'issues'),
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc')
        );
        
        onSnapshot(q, (snapshot) => {
            userReports = [];
            snapshot.forEach((doc) => {
                userReports.push({ id: doc.id, ...doc.data() });
            });
            
            updateStats();
            displayReports();
        });
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

function updateStats() {
    const total = userReports.length;
    const pending = userReports.filter(r => r.status === 'pending').length;
    const inProgress = userReports.filter(r => r.status === 'in-progress').length;
    const resolved = userReports.filter(r => r.status === 'resolved').length;
    
    document.getElementById('totalReports').textContent = total;
    document.getElementById('pendingReports').textContent = pending;
    document.getElementById('progressReports').textContent = inProgress;
    document.getElementById('resolvedReports').textContent = resolved;
}

function displayReports() {
    const container = document.getElementById('reportsContainer');
    
    let filteredReports = userReports;
    if (selectedFilter !== 'all') {
        filteredReports = userReports.filter(r => r.status === selectedFilter);
    }
    
    if (filteredReports.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No reports found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredReports.map(report => `
        <div class="report-card" onclick="viewReportDetails('${report.id}')">
            <div class="report-header">
                <div>
                    <div class="report-title">${report.title}</div>
                    <div class="report-meta">${formatDate(report.createdAt)}</div>
                </div>
                <div class="status-badge status-${report.status}">
                    ${getStatusIcon(report.status)} ${formatStatus(report.status)}
                </div>
            </div>
            <div class="report-body">
                <div class="report-description">${truncateText(report.description, 150)}</div>
                <div class="report-footer">
                    <span class="report-category">${getCategoryIcon(report.category)} ${formatCategory(report.category)}</span>
                    <span class="report-category">📍 ${report.location || 'Location not specified'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

document.getElementById('reportForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitReportBtn');
    submitBtn.disabled = true;
    
    try {
        const title = document.getElementById('issueTitle').value;
        const description = document.getElementById('issueDescription').value;
        let category = document.getElementById('issueCategory').value;
        const priority = document.getElementById('issuePriority').value;
        const latitude = document.getElementById('latitude').value;
        const longitude = document.getElementById('longitude').value;
        const photoFile = document.getElementById('issuePhoto').files[0];
        
        if (!latitude || !longitude) {
            alert('Please select a location');
            submitBtn.disabled = false;
            return;
        }
        
        if (!category) {
            category = await classifyIssueWithAI(title, description);
        }
        
        const aiSummary = await generateAISummary(title, description);
        
        let photoURL = null;
        if (photoFile) {
            const storageRef = ref(storage, `issues/${currentUser.uid}/${Date.now()}_${photoFile.name}`);
            await uploadBytes(storageRef, photoFile);
            photoURL = await getDownloadURL(storageRef);
        }
        
        await addDoc(collection(db, 'issues'), {
            userId: currentUser.uid,
            title: title,
            description: description,
            category: category,
            priority: priority,
            location: document.getElementById('locationDisplay').value,
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            photoURL: photoURL,
            aiSummary: aiSummary,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        
        document.getElementById('reportForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('imagePreview').classList.remove('active');
        document.getElementById('aiResult').style.display = 'none';
        
        alert('Issue reported successfully!');
        showSection('my-reports');
    } catch (error) {
        console.error('Error submitting report:', error);
        alert('Error submitting report. Please try again.');
    } finally {
        submitBtn.disabled = false;
    }
});

document.getElementById('getLocationBtn').addEventListener('click', () => {
    if (navigator.geolocation) {
        const btn = document.getElementById('getLocationBtn');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span> Getting location...';
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                document.getElementById('latitude').value = lat;
                document.getElementById('longitude').value = lon;
                
                try {
                    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=YOUR_GOOGLE_MAPS_API_KEY`);
                    const data = await response.json();
                    
                    if (data.results && data.results[0]) {
                        document.getElementById('locationDisplay').value = data.results[0].formatted_address;
                    } else {
                        document.getElementById('locationDisplay').value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
                    }
                } catch (error) {
                    document.getElementById('locationDisplay').value = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
                }
                
                btn.disabled = false;
                btn.innerHTML = '<span>📍 Use Current Location</span>';
            },
            (error) => {
                console.error('Error getting location:', error);
                alert('Unable to get your location. Please enable location services.');
                btn.disabled = false;
                btn.innerHTML = '<span>📍 Use Current Location</span>';
            }
        );
    } else {
        alert('Geolocation is not supported by your browser');
    }
});

document.getElementById('issuePhoto').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            preview.classList.add('active');
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('issueDescription').addEventListener('blur', async () => {
    const title = document.getElementById('issueTitle').value;
    const description = document.getElementById('issueDescription').value;
    const categorySelect = document.getElementById('issueCategory');
    
    if (title && description && !categorySelect.value) {
        const aiResult = document.getElementById('aiResult');
        aiResult.style.display = 'block';
        document.getElementById('aiCategory').innerHTML = '<div class="spinner"></div> Analyzing...';
        document.getElementById('aiSummary').innerHTML = '';
        
        try {
            const category = await classifyIssueWithAI(title, description);
            const summary = await generateAISummary(title, description);
            
            categorySelect.value = category;
            document.getElementById('aiCategory').textContent = `Category: ${formatCategory(category)}`;
            document.getElementById('aiSummary').textContent = summary;
        } catch (error) {
            console.error('AI analysis error:', error);
            aiResult.style.display = 'none';
        }
    }
});

async function classifyIssueWithAI(title, description) {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Classify this civic issue into ONE of these categories: roads, water, electricity, garbage, safety, parks, other.
                        
Title: ${title}
Description: ${description}

Reply with ONLY the category name, nothing else.`
                    }]
                }]
            })
        });
        
        const data = await response.json();
        const category = data.candidates[0].content.parts[0].text.trim().toLowerCase();
        
        const validCategories = ['roads', 'water', 'electricity', 'garbage', 'safety', 'parks', 'other'];
        return validCategories.includes(category) ? category : 'other';
    } catch (error) {
        console.error('AI classification error:', error);
        return 'other';
    }
}

async function generateAISummary(title, description) {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Summarize this civic issue in one concise sentence (max 100 characters):

Title: ${title}
Description: ${description}`
                    }]
                }]
            })
        });
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text.trim();
    } catch (error) {
        console.error('AI summary error:', error);
        return 'Summary unavailable';
    }
}

document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedFilter = tab.dataset.filter;
        displayReports();
    });
});

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.getAttribute('href').substring(1);
        showSection(section);
        
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
    });
});

window.showSection = function(section) {
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    
    const sectionMap = {
        'dashboard': 'dashboardSection',
        'report': 'reportSection',
        'my-reports': 'myReportsSection'
    };
    
    const sectionId = sectionMap[section];
    if (sectionId) {
        document.getElementById(sectionId).style.display = 'block';
    }
    
    const titleMap = {
        'dashboard': 'Dashboard',
        'report': 'Report Issue',
        'my-reports': 'My Reports'
    };
    
    document.getElementById('pageTitle').textContent = titleMap[section] || 'Dashboard';
};

window.viewReportDetails = function(reportId) {
    const report = userReports.find(r => r.id === reportId);
    if (!report) return;
    
    const modal = document.getElementById('reportModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="issue-detail">
            <h4>Title</h4>
            <p>${report.title}</p>
        </div>
        <div class="issue-detail">
            <h4>Description</h4>
            <p>${report.description}</p>
        </div>
        <div class="issue-detail">
            <h4>Category</h4>
            <p>${getCategoryIcon(report.category)} ${formatCategory(report.category)}</p>
        </div>
        <div class="issue-detail">
            <h4>Status</h4>
            <p><span class="status-badge status-${report.status}">${getStatusIcon(report.status)} ${formatStatus(report.status)}</span></p>
        </div>
        <div class="issue-detail">
            <h4>Priority</h4>
            <p>${formatPriority(report.priority)}</p>
        </div>
        <div class="issue-detail">
            <h4>Location</h4>
            <p>📍 ${report.location || 'Not specified'}</p>
        </div>
        ${report.aiSummary ? `
        <div class="issue-detail">
            <h4>AI Summary</h4>
            <p>${report.aiSummary}</p>
        </div>
        ` : ''}
        ${report.photoURL ? `
        <div class="issue-detail">
            <h4>Photo</h4>
            <img src="${report.photoURL}" alt="Issue photo" class="issue-image">
        </div>
        ` : ''}
        <div class="issue-detail">
            <h4>Submitted</h4>
            <p>${formatDate(report.createdAt)}</p>
        </div>
        ${report.adminRemarks ? `
        <div class="issue-detail">
            <h4>Admin Remarks</h4>
            <p>${report.adminRemarks}</p>
        </div>
        ` : ''}
    `;
    
    modal.classList.add('active');
};

window.closeReportModal = function() {
    document.getElementById('reportModal').classList.remove('active');
};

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

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}
