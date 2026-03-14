// AI Study Assistant - Main Script
// TODO: Implement features step-by-step

console.log('AI Study Assistant loaded!');

// Placeholder for API key - user to replace
const AI_API_KEY = 'YOUR_OPENAI_OR_GROQ_API_KEY_HERE';
const AI_API_URL = 'https://api.openai.com/v1/chat/completions'; // or Groq endpoint

let courses = [];

// Init
document.addEventListener('DOMContentLoaded', () => {
    setupAuthListeners();
    setupChatBot();
});

let currentUser = null;

function setupAuthListeners() {
    document.getElementById('login-frm').onsubmit = handleLogin;
    document.getElementById('demo-btn').onclick = () => enterDemo();
    document.getElementById('logout-btn').onclick = logout;
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    if (!username || !password) {
        document.getElementById('login-msg').textContent = 'Please fill all fields.';
        return;
    }
    // Simple hash for demo (not secure)
    const hash = btoa(username + ':' + password);
    localStorage.setItem('user_' + hash, 'true'); // Allow
    currentUser = username;
    localStorage.setItem('currentUser', username);
    showApp();
    loadUserCourses();
    document.getElementById('login-msg').textContent = 'Welcome, ' + username + '!';
}

function enterDemo() {
    currentUser = 'demo';
    localStorage.setItem('currentUser', 'demo');
    showApp();
    loadUserCourses();
}

function showApp() {
    document.getElementById('login-container').style.display = 'none';
    document.getElementById('main-header').style.display = 'block';
    document.getElementById('main-app').style.display = 'block';
    setupAppListeners();
    document.getElementById('chat-bot').style.display = 'flex';
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('login-container').style.display = 'flex';
    document.getElementById('main-header').style.display = 'none';
    document.getElementById('main-app').style.display = 'none';
}

function getUserCoursesKey() {
    return 'courses_' + (currentUser || 'demo');
}

function loadUserCourses() {
    const saved = localStorage.getItem(getUserCoursesKey());
    courses = saved ? JSON.parse(saved) : generateDemoCourses();
    saveCourses(); // Save demo if none
    loadCourses();
}

function generateDemoCourses() {
    const today = new Date();
    const demoDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    return [
        {
            id: 1,
            name: "Mathematics 101",
            subject: "Mathematics",
            examDate: demoDate.toISOString().split('T')[0],
            complexity: 7,
            scores: [80, 75, 82],
            created: new Date().toISOString()
        },
        {
            id: 2,
            name: "Computer Science",
            subject: "Computer Science",
            examDate: demoDate.toISOString().split('T')[0],
            complexity: 8,
            scores: [90, 85, 92],
            created: new Date().toISOString()
        },
        {
            id: 3,
            name: "Physics Fundamentals",
            subject: "Physics",
            examDate: demoDate.toISOString().split('T')[0],
            complexity: 6,
            scores: [70, 65, 78],
            created: new Date().toISOString()
        }
    ];
}

function setupAppListeners() {
    document.getElementById('add-course').onclick = () => {
        document.getElementById('course-modal').style.display = 'block';
    };
    
    // ... rest of setupEventListeners logic
    const closeModal = document.querySelector('.close');
    if (closeModal) closeModal.onclick = () => document.getElementById('course-modal').style.display = 'none';
    
    document.getElementById('course-form').onsubmit = addCourse;
    
    window.onclick = (e) => {
        const modal = document.getElementById('course-modal');
        if (e.target == modal) modal.style.display = 'none';
    };

    document.getElementById('analyze-btn').onclick = analyzePatterns;
    document.getElementById('rec-btn').onclick = getRecommendations;
    document.getElementById('quiz-btn').onclick = generateQuestions;
    document.getElementById('schedule-btn').onclick = generateSchedule;
}

function setupEventListeners() {
    document.getElementById('add-course').onclick = () => {
        document.getElementById('course-modal').style.display = 'block';
    };

    document.querySelector('.close').onclick = () => {
        document.getElementById('course-modal').style.display = 'none';
    };

    document.getElementById('course-form').onsubmit = addCourse;

    window.onclick = (e) => {
        const modal = document.getElementById('course-modal');
        if (e.target == modal) modal.style.display = 'none';
    };

    // Other buttons
    document.getElementById('analyze-btn').onclick = analyzePatterns;
    document.getElementById('rec-btn').onclick = getRecommendations;
    document.getElementById('quiz-btn').onclick = generateQuestions;
    document.getElementById('schedule-btn').onclick = generateSchedule;
}

function populateSubjects() {
    fetch('materials.json').then(r => r.json()).then(data => {
        const select = document.getElementById('subject-select');
        data.subjects.forEach(subject => {
            const opt = document.createElement('option');
            opt.value = subject;
            opt.textContent = subject;
            select.appendChild(opt);
        });
        select.onchange = (e) => {
            document.getElementById('course-name').value = e.target.value || '';
        };
    }).catch(() => console.log('No materials.json'));
}

function addCourse(e) {
    e.preventDefault();
    const subject = document.getElementById('subject-select').value;
    const name = document.getElementById('course-name').value || subject;
    const examDate = document.getElementById('exam-date').value;
    const complexity = parseInt(document.getElementById('complexity').value);
    const scoresStr = document.getElementById('scores').value;
    const scores = scoresStr ? scoresStr.split(',').map(s => parseFloat(s.trim())).filter(s => !isNaN(s)) : [];

    const course = {
        id: Date.now(),
        name,
        subject,
        examDate,
        complexity,
        scores,
        created: new Date().toISOString()
    };

    courses.push(course);
    saveCourses();
    loadCourses();
    document.getElementById('course-form').reset();
    document.getElementById('course-modal').style.display = 'none';
}

populateSubjects();

function loadCourses() {
    const list = document.getElementById('course-list');
    list.innerHTML = courses.map(course => `
        <div class="course-item">
            <label><input type="checkbox" class="course-select" data-id="${course.id}"></label>
            <strong>${course.name}</strong> - Exam: ${new Date(course.examDate).toLocaleDateString()}
            <br>Complexity: ${course.complexity}/10 | Avg Score: ${course.scores.length ? (course.scores.reduce((a,b)=>a+b,0)/course.scores.length).toFixed(0) : '--'}% | Scores: ${course.scores.join(', ') || 'None'}
            <div class="course-actions">
                <button onclick="editCourse(${course.id})" title="Edit">✏️</button>
                <button onclick="deleteCourse(${course.id})" title="Delete">🗑️</button>
            </div>
        </div>
    `).join('');
    updateDashboardStats();
    setupCourseListeners();
}

function setupCourseListeners() {
    // Select all
    document.getElementById('select-all').onchange = (e) => {
        document.querySelectorAll('.course-select').forEach(cb => cb.checked = e.target.checked);
        toggleBulkDelete();
    };
    
    // Individual checkboxes
    document.querySelectorAll('.course-select').forEach(cb => {
        cb.onchange = toggleBulkDelete;
    });
    
    // Sort
    document.getElementById('sort-courses').onchange = sortCourses;
    
    // Bulk delete
    document.getElementById('bulk-delete').onclick = bulkDelete;
}

function toggleBulkDelete() {
    const checked = document.querySelectorAll('.course-select:checked').length > 0;
    document.getElementById('bulk-delete').disabled = !checked;
}

function sortCourses() {
    const sortBy = document.getElementById('sort-courses').value;
    courses.sort((a,b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'examDate') return new Date(a.examDate) - new Date(b.examDate);
        if (sortBy === 'complexity') return a.complexity - b.complexity;
    });
    loadCourses();
}

function bulkDelete() {
    if (confirm('Delete selected courses?')) {
        const selectedIds = Array.from(document.querySelectorAll('.course-select:checked')).map(cb => parseInt(cb.dataset.id));
        courses = courses.filter(c => !selectedIds.includes(c.id));
        saveCourses();
        loadCourses();
    }
}

function editCourse(id) {
    const course = courses.find(c => c.id === id);
    if (course) {
        document.getElementById('course-name').value = course.name;
        document.getElementById('exam-date').value = course.examDate;
        document.getElementById('complexity').value = course.complexity;
        document.getElementById('scores').value = course.scores.join(',');
        // Change to edit mode - add data-id to form
        document.getElementById('course-form').dataset.editing = id;
        document.querySelector('#course-form button[type="submit"]').textContent = 'Update Course';
        document.getElementById('course-modal').style.display = 'block';
    }
}

// Modify addCourse to handle edit
// (add logic if dataset.editing)

function clearData() {
    if (confirm('Clear all courses?')) {
        courses = [];
        saveCourses();
        loadCourses();
    }
}

function quickAddCourse() {
    document.getElementById('course-name').value = 'New Course';
    document.getElementById('course-modal').style.display = 'block';
}

function saveCourses() {
    localStorage.setItem('courses', JSON.stringify(courses));
}

function deleteCourse(id) {
    courses = courses.filter(c => c.id !== id);
    saveCourses();
    loadCourses();
}

function exportData() {
    const dataStr = JSON.stringify(courses, null, 2);
    const blob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'study-data.json';
    a.click();
}

// Add export button to dashboard later if needed

function analyzePatterns() {
    if (courses.length === 0) return alert('Add a course first!');
    let totalAvg = 0;
    let totalCourses = 0;
    let weakCourses = [];
    courses.forEach(course => {
        if (course.scores.length > 0) {
            const avg = course.scores.reduce((a, b) => a + b, 0) / course.scores.length;
            totalAvg += avg;
            totalCourses++;
            if (avg < 70) weakCourses.push(course.name);
        }
    });
    const overallAvg = totalCourses > 0 ? (totalAvg / totalCourses).toFixed(1) : 0;
    const today = new Date();
    const daysLeft = courses.map(c => Math.max(0, Math.ceil((new Date(c.examDate) - today) / (1000*60*60*24)))).reduce((a,b)=>a+b,0) / courses.length || 0;
    document.getElementById('analytics-results').innerHTML = `
        <div class="results">
            <p><strong>Overall Avg Score:</strong> ${overallAvg}%</p>
            <p><strong>Avg Days to Exam:</strong> ${daysLeft.toFixed(0)}</p>
            ${weakCourses.length > 0 ? `<p><strong>Weak Courses:</strong> ${weakCourses.join(', ')}</p>` : ''}
            <p>Focus on consistency!</p>
        </div>
    `;
}

async function callAI(prompt) {
    if (AI_API_KEY === 'YOUR_OPENAI_OR_GROQ_API_KEY_HERE') {
        return 'Please set your API key in script.js first!';
    }
    try {
        const response = await fetch(AI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AI_API_KEY}`
            },
            body: JSON.stringify({
                model: AI_API_URL.includes('groq') ? 'llama3-8b-8192' : 'gpt-3.5-turbo',
                messages: [{role: 'user', content: prompt}],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('AI Error:', error);
        return 'AI service unavailable. Check key/URL.';
    }
}

function getRecommendations() {
    if (courses.length === 0) return alert('Add a course first!');
    const courseNames = courses.map(c => c.name).join(', ');
    const prompt = `Recommend 3-5 free study materials/resources/videos for courses: ${courseNames}. Focus on effective learning for exams. Include links if possible.`;
    document.getElementById('rec-results').innerHTML = '<div class="results">AI thinking...</div>';
    callAI(prompt).then(result => {
        document.getElementById('rec-results').innerHTML = `<div class="results">${result}</div>`;
    });
}

async function generateQuestions() {
    if (courses.length === 0) return alert('Add a course first!');
    
    const selectedCourse = courses[0];
    document.getElementById('quiz-results').innerHTML = '<div class="results loading">Loading predefined + AI questions...</div>';
    
    try {
        const predefined = await loadPredefinedQuestions(selectedCourse.subject || selectedCourse.name);
        let aiPart = '';
        if (AI_API_KEY !== 'YOUR_OPENAI_OR_GROQ_API_KEY_HERE') {
            aiPart = await callAI(`Generate 2 additional MCQs for ${selectedCourse.name}`);
        }
        document.getElementById('quiz-results').innerHTML = `<div class="results">
            <h4>📝 Practice Questions for ${selectedCourse.name}</h4>
            ${predefined}
            <div class="ai-section">${aiPart}</div>
            <p><em>Predefined from database + AI generated</em></p>
        </div>`;
    } catch(e) {
        document.getElementById('quiz-results').innerHTML = '<div class="results">Predefined questions unavailable, AI fallback.</div>';
    }
}

function loadPredefinedQuestions(subject) {
    return fetch('practice-questions.json').then(r => r.json()).then(data => {
        const qlist = data.questions[subject] || data.questions.Mathematics.slice(0,2);
        return qlist.map(q => `
            <div class="question">
                <strong>Q:</strong> ${q.q}
                <ul>
                    ${q.options.map((o,i) => `<li>${String.fromCharCode(65+i)}) ${o}</li>`).join('')}
                </ul>
                <strong>Answer:</strong> <span style="color: green">${q.options[q.answer]}</span>
                <em>${q.explanation}</em>
            </div>
        `).join('<hr>');
    }).catch(() => '<p>Demo questions loading...</p>');
}

function generateSchedule() {
    if (courses.length === 0) return alert('Add a course first!');
    const today = new Date();
    let schedule = '<div class="results"><h4>Personalized Schedule</h4>';
    courses.forEach(course => {
        const daysLeft = Math.max(1, Math.ceil((new Date(course.examDate) - today) / (1000*60*60*24)));
        const dailyHours = Math.min(8, Math.max(1, course.complexity * 1.5 / (daysLeft / 7))); // Weekly adjust
        const pomodoros = Math.round(dailyHours * 2); // 25min each
        schedule += `
            <div class="course-item">
                <strong>${course.name}</strong>: ${dailyHours.toFixed(1)}h/day (${pomodoros} pomodoros)
                <br>Days left: ${daysLeft} | Target: ${course.complexity}/10
            </div>
        `;
    });
    schedule += '<p>Technique: Pomodoro (25min study + 5min break). Review weak topics daily.</p></div>';
    document.getElementById('schedule-results').innerHTML = schedule;
}
