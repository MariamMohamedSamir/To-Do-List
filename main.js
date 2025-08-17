// Load tasks from localStorage when page loads
window.addEventListener("load", function(){
    loadDataFromStorage();
});

// Select DOM elements
const input = document.getElementById("input");
const submit = document.getElementById("submit");
const tasksContainer = document.querySelector(".tasksContainer");
const deleteAllDone = document.querySelector(".deleteAllDone");
const scrollToTop = document.querySelector(".scrollToTop");

let tasksArray = [];

// Add a new task object to tasksArray
function addTaskToArray(taskTitle) {
    if (input.value.trim() === "") return false;
    let task = {
        id : Date.now(),
        title : taskTitle,
        completed : false,
        date : new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
    };
    tasksArray.push(task);
    return true;
};

// Save tasksArray to localStorage
function saveTasksInStorage() {
    localStorage.setItem("tasks", JSON.stringify(tasksArray));
};

// Tasks container visibility
function toggleTasksContainer() {
    if (tasksArray.length > 0) {
        tasksContainer.style.display = "flex";
    } else {
        tasksContainer.style.display = "none";
    }
};

// Create task element in DOM
function createTaskDiv(taskObj) {
    let taskContainer = document.createElement("div");
    let taskData = document.createElement("div"); 
    let taskTitle = document.createElement("h3");
    let dateDisplay = document.createElement("div");
    let icons = document.createElement("div");
    let editIcon = document.createElement("i");
    let doneIcon = document.createElement("i");
    let deleteIcon = document.createElement("i");

    taskContainer.dataset.id = taskObj.id;
    taskTitle.textContent = taskObj.title;
    dateDisplay.textContent = taskObj.date;

    taskContainer.classList.add("task-container");
    taskData.classList.add("task-data");
    taskTitle.classList.add("task-title");
    dateDisplay.classList.add("date-display");
    icons.classList.add("icons");
    doneIcon.classList.add("fa-solid", "fa-circle-check", "done-icon");
    deleteIcon.classList.add("fa-solid", "fa-trash", "delete-icon");    
    editIcon.classList.add("fa-solid", "fa-pen", "edit-icon");

    if (taskObj.completed) {
        taskTitle.classList.add("done-task");
        editIcon.classList.add("disabled");
    };

    taskData.append(taskTitle, dateDisplay);
    icons.append(editIcon, doneIcon, deleteIcon);
    taskContainer.append(taskData, icons);
    tasksContainer.appendChild(taskContainer);

    function findTaskIndexById(taskContainer) {
        let id = taskContainer.dataset.id;
        let index = tasksArray.findIndex(t => t.id === Number(id));
        return index;
    };

    // Edit task title
    editIcon.addEventListener("click", function(){
        let index = findTaskIndexById(taskContainer);
        if (tasksArray[index].completed) {
            return; 
        };

        let editInput = document.createElement("input");
        editInput.type = "text";
        editInput.classList.add("edit-input");
        editInput.value = taskTitle.textContent;

        let saveIcon = document.createElement("i")
        saveIcon.classList.add("fa-solid", "fa-floppy-disk", "save-icon");

        taskData.replaceChild(editInput, taskTitle);
        icons.replaceChild(saveIcon, editIcon);

        editInput.focus();

        // Save edited task
        function saveEdit(){
            if (editInput.value === ""){
                editInput.value = taskTitle.textContent;
            };

            taskTitle.textContent = editInput.value;
            taskData.replaceChild(taskTitle, editInput);
            icons.replaceChild(editIcon, saveIcon);
            let index = findTaskIndexById(taskContainer);
            tasksArray[index].title = editInput.value;
            saveTasksInStorage();
        };

        saveIcon.addEventListener("click", function(){
            saveEdit();
        });
        editInput.addEventListener("keydown", function(e){
            if(e.key === "Enter") saveEdit();
        });
    });

    // Mark task as completed
    doneIcon.addEventListener("click", function(){
        let index = findTaskIndexById(taskContainer);
        if (index === -1) return;
        tasksArray[index].completed = !tasksArray[index].completed;
        saveTasksInStorage();
        taskTitle.classList.toggle("done-task");

        // Disable editing if completed
        if ( tasksArray[index].completed) {
            editIcon.classList.add("disabled");
            editIcon.title = "Can't edit completed task"; 
        } else {
            editIcon.classList.remove("disabled");
            editIcon.title = ""; 
        };
    });

    // Delete individual task
    deleteIcon.addEventListener("click", function(){
        let index = findTaskIndexById(taskContainer);
        if (index !== -1) {
            tasksArray.splice(index, 1);
            saveTasksInStorage();
            tasksContainer.removeChild(taskContainer);
            toggleTasksContainer();
        };
    })
};

// Delete all completed tasks
deleteAllDone.addEventListener("click", function(){
    tasksArray = tasksArray.filter(t => t.completed === false);
    saveTasksInStorage();
    tasksContainer.innerHTML = "";
    tasksArray.forEach(task => {
        createTaskDiv(task);
        toggleTasksContainer();
    });
});

// Load tasks from localStorage into DOM
function loadDataFromStorage() {
    let data = localStorage.getItem("tasks");
    if (data) {
        tasksArray = JSON.parse(data);
        tasksArray.forEach(task => {createTaskDiv(task)});
        toggleTasksContainer();
    };
};

// Handle adding a new task
function handleSubmit() {
    let taskTitle = input.value.trim();
    if (taskTitle === "") return;
    addTaskToArray(taskTitle);
    saveTasksInStorage();
    createTaskDiv(tasksArray[tasksArray.length-1]);
    toggleTasksContainer();
    input.value = "";
};

// Event listeners for adding tasks
submit.addEventListener("click", function(){
    handleSubmit();
});
input.addEventListener("keydown", function(e){
    if (e.key === "Enter") {
        handleSubmit();
    };
});

// Handle adding a new task
window.addEventListener("scroll", function(){
    if (this.scrollY > 350) {
        scrollToTop.style.display = "block";
    } else {
        scrollToTop.style.display = "none";
    };
});

// Scroll to top action
scrollToTop.addEventListener("click", function(){
    window.scrollTo(
        {
            top: 0,
            behavior: "smooth"
        });
});