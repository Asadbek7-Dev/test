let taskToDelete = null; // O'chirilishi kerak bo'lgan vazifani vaqtincha saqlash uchun

document.addEventListener("DOMContentLoaded", () => {
    getLocalTodos();
    // Mavzuni yuklash
    if (localStorage.getItem("theme") === "dark") {
        document.body.setAttribute("data-theme", "dark");
        document.getElementById("themeToggle").innerText = "☀️ Kunduzgi rejim";
    }
});

// Tungi rejim funksiyasi
const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
    const isDark = document.body.hasAttribute("data-theme");
    if (isDark) {
        document.body.removeAttribute("data-theme");
        themeToggle.innerText = "🌙 Tungi rejim";
        localStorage.setItem("theme", "light");
    } else {
        document.body.setAttribute("data-theme", "dark");
        themeToggle.innerText = "☀️ Kunduzgi rejim";
        localStorage.setItem("theme", "dark");
    }
});

// Vazifa qo'shish
function addTask() {
    const input = document.getElementById("todoInput");
    const val = input.value.trim();
    if (!val) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " | " + new Date().toLocaleDateString();
    const id = Date.now();

    createTodoElement(val, false, time, id);
    saveLocalTodos(val, false, time, id);
    input.value = "";
    input.focus();
}

// HTML elementni yaratish
function createTodoElement(text, isCompleted, time, id) {
    const ul = document.getElementById("todoList");
    const li = document.createElement("li");
    li.setAttribute("data-id", id);
    if (isCompleted) li.classList.add("completed");

    li.innerHTML = `
        <div class="task-main">
            <div class="task-left" style="display: flex; align-items: center; flex: 1; gap: 10px;">
                <div class="checkbox-custom"></div>
                <span class="text-content">${text}</span>
            </div>
            <span class="delete-btn"><i class="fas fa-trash-alt"></i></span>
        </div>
        <small class="time-stamp">🕒 ${time}</small>
    `;

    // 1. Checkbox / Bajarilgan deb belgilash
    li.onclick = (e) => {
        if (e.target.closest('.delete-btn') || e.target.tagName === 'INPUT') return;
        li.classList.toggle("completed");
        updateLocalStatus(id);
        updateProgress();
    };

    // 2. O'chirish (Modalni ochish)
    li.querySelector(".delete-btn").onclick = (e) => {
        e.stopPropagation();
        // O'chirishdan oldin element ma'lumotlarini saqlab qo'yamiz
        taskToDelete = { id, element: li };
        document.getElementById("deleteModal").style.display = "flex";
    };

    // 3. Tahrirlash (Ikki marta bosilganda)
    li.querySelector(".text-content").ondblclick = function(e) {
        e.stopPropagation();
        const span = this;
        const originalText = span.innerText;
        const editInput = document.createElement("input");
        editInput.className = "edit-input";
        editInput.value = originalText;

        span.innerText = "";
        span.appendChild(editInput);
        editInput.focus();

        const save = () => {
            const newText = editInput.value.trim() || originalText;
            span.innerText = newText;
            updateLocalText(id, newText);
        };

        editInput.onblur = save;
        editInput.onkeydown = (ev) => { if (ev.key === "Enter") editInput.blur(); };
    };

    ul.prepend(li); 
    updateProgress();
}

// --- MODAL TUGMALARI UCHUN MANTIQ ---

const confirmBtn = document.getElementById("confirmBtn");
const cancelBtn = document.getElementById("cancelBtn");

// "Ha" tugmasi bosilganda
confirmBtn.onclick = () => {
    if (taskToDelete) {
        removeLocalTodo(taskToDelete.id);
        taskToDelete.element.classList.add("fall-effect");
        
        setTimeout(() => { 
            taskToDelete.element.remove(); 
            updateProgress();
            closeModal();
        }, 400);
    }
};

// "Yo'q" tugmasi bosilganda
cancelBtn.onclick = closeModal;

function closeModal() {
    document.getElementById("deleteModal").style.display = "none";
    taskToDelete = null;
}

// Modal oynasi atrofga bosilganda yopilishi
window.onclick = (event) => {
    const modal = document.getElementById("deleteModal");
    if (event.target === modal) closeModal();
};

// --- Qolgan funksiyalar (Progress va Storage) ---

function updateProgress() {
    const all = document.querySelectorAll("#todoList li").length;
    const done = document.querySelectorAll("#todoList li.completed").length;
    const percent = all === 0 ? 0 : Math.round((done / all) * 100);
    
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressText").innerText = percent + "% bajarildi";
}

function saveLocalTodos(text, completed, time, id) {
    let todos = localStorage.getItem("todos") ? JSON.parse(localStorage.getItem("todos")) : [];
    todos.push({ text, completed, time, id });
    localStorage.setItem("todos", JSON.stringify(todos));
}

function getLocalTodos() {
    let todos = localStorage.getItem("todos") ? JSON.parse(localStorage.getItem("todos")) : [];
    todos.forEach(t => createTodoElement(t.text, t.completed, t.time, t.id));
}

function removeLocalTodo(id) {
    let todos = JSON.parse(localStorage.getItem("todos"));
    localStorage.setItem("todos", JSON.stringify(todos.filter(t => t.id !== id)));
}

function updateLocalStatus(id) {
    let todos = JSON.parse(localStorage.getItem("todos"));
    todos.forEach(t => { if(t.id === id) t.completed = !t.completed; });
    localStorage.setItem("todos", JSON.stringify(todos));
}

function updateLocalText(id, newText) {
    let todos = JSON.parse(localStorage.getItem("todos"));
    todos.forEach(t => { if(t.id === id) t.text = newText; });
    localStorage.setItem("todos", JSON.stringify(todos));
}