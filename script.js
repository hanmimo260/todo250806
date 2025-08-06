// 전역 변수
let tasks = [];
let currentDate = new Date();
let editingTaskId = null;

// DOM 요소들
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const calendarDays = document.getElementById('calendarDays');
const currentMonth = document.getElementById('currentMonth');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const editTaskDate = document.getElementById('editTaskDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const closeModal = document.querySelector('.close');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    setDefaultDate();
    renderTasks();
    renderCalendar();
    setupEventListeners();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    // 할 일 추가
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });

    // 뷰 전환
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));

    // 달력 네비게이션
    prevMonth.addEventListener('click', () => changeMonth(-1));
    nextMonth.addEventListener('click', () => changeMonth(1));

    // 모달 이벤트
    saveEditBtn.addEventListener('click', saveEdit);
    closeModal.addEventListener('click', closeEditModal);
    window.addEventListener('click', function(e) {
        if (e.target === editModal) closeEditModal();
    });
}

// 기본 날짜 설정
function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    taskDate.value = `${year}-${month}-${day}`;
}

// 로컬 스토리지에서 할 일 불러오기
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// 로컬 스토리지에 할 일 저장
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 할 일 추가
function addTask() {
    const text = taskInput.value.trim();
    const date = taskDate.value;
    
    if (!text || !date) {
        alert('할 일과 날짜를 모두 입력해주세요.');
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    renderCalendar();
    
    // 입력 필드 초기화
    taskInput.value = '';
    taskInput.focus();
}

// 할 일 렌더링
function renderTasks() {
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        taskList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">할 일이 없습니다.</p>';
        return;
    }

    // 날짜별로 정렬
    const sortedTasks = tasks.sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

// YYYY-MM-DD 문자열을 Date 객체로 변환 (로컬 타임존)
function parseDateString(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
}

// 할 일 요소 생성
function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskDiv.dataset.id = task.id;

    // 날짜 파싱 수정
    const date = parseDateString(task.date);
    const formattedDate = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;

    taskDiv.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <div class="task-text">${task.text}</div>
            <div class="task-date">${formattedDate}</div>
        </div>
        <div class="task-actions">
            <button class="edit-btn">수정</button>
            <button class="delete-btn">삭제</button>
        </div>
    `;

    // 이벤트 리스너 추가
    const checkbox = taskDiv.querySelector('.task-checkbox');
    const editBtn = taskDiv.querySelector('.edit-btn');
    const deleteBtn = taskDiv.querySelector('.delete-btn');

    checkbox.addEventListener('change', () => toggleTask(task.id));
    editBtn.addEventListener('click', () => openEditModal(task));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    return taskDiv;
}

// 할 일 완료/미완료 토글
function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        renderCalendar();
    }
}

// 할 일 삭제
function deleteTask(taskId) {
    if (confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        renderCalendar();
    }
}

// 수정 모달 열기
function openEditModal(task) {
    editingTaskId = task.id;
    editTaskInput.value = task.text;
    editTaskDate.value = task.date;
    editModal.style.display = 'block';
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.style.display = 'none';
    editingTaskId = null;
    editTaskInput.value = '';
    editTaskDate.value = '';
}

// 수정 저장
function saveEdit() {
    const text = editTaskInput.value.trim();
    const date = editTaskDate.value;
    
    if (!text || !date) {
        alert('할 일과 날짜를 모두 입력해주세요.');
        return;
    }

    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        task.text = text;
        task.date = date;
        saveTasks();
        renderTasks();
        renderCalendar();
        closeEditModal();
    }
}

// 뷰 전환
function switchView(view) {
    if (view === 'list') {
        listView.classList.add('active');
        calendarView.classList.remove('active');
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
    } else {
        calendarView.classList.add('active');
        listView.classList.remove('active');
        calendarViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    }
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    currentMonth.textContent = `${year}년 ${month + 1}월`;
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    calendarDays.innerHTML = '';
    
    const today = new Date();
    const isToday = (date) => {
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    };

    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        if (date.getMonth() !== month) {
            dayDiv.classList.add('other-month');
        }
        
        if (isToday(date)) {
            dayDiv.classList.add('today');
        }
        
        const dayNumber = document.createElement('div');
        dayNumber.className = 'calendar-day-number';
        dayNumber.textContent = date.getDate();
        
        const dayTasks = document.createElement('div');
        dayTasks.className = 'calendar-day-tasks';
        
        // 해당 날짜의 할 일들 가져오기 (parseDateString 사용)
        const dayTasksList = tasks.filter(task => {
            const taskDateObj = parseDateString(task.date);
            return taskDateObj.getFullYear() === date.getFullYear() &&
                   taskDateObj.getMonth() === date.getMonth() &&
                   taskDateObj.getDate() === date.getDate();
        });
        
        // 최대 3개까지 표시, 그 이상이면 "외 n개"로 표시
        if (dayTasksList.length > 0) {
            const maxShow = 3;
            dayTasksList.slice(0, maxShow).forEach(task => {
                const taskText = document.createElement('div');
                taskText.className = 'calendar-task-text';
                taskText.textContent = task.text;
                taskText.title = task.text;
                dayTasks.appendChild(taskText);
            });
            if (dayTasksList.length > maxShow) {
                const more = document.createElement('div');
                more.className = 'calendar-task-more';
                more.textContent = `외 ${dayTasksList.length - maxShow}개`;
                dayTasks.appendChild(more);
            }
        }
        
        dayDiv.appendChild(dayNumber);
        dayDiv.appendChild(dayTasks);
        calendarDays.appendChild(dayDiv);
    }
}

// 달력 월 변경
function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

// 날짜 포맷팅 헬퍼 함수
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
} 