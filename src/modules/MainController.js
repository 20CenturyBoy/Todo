//import UI from './UI.js'
import TasksCategory from './tasksCategory.js'
import Task from './task.js'
import { create } from 'enhanced-resolve'

export default class MainController{
    constructor() {
      this.home = new TasksCategory("Home") 
      this.today = new TasksCategory("Today") 
      this.this_week = new TasksCategory("This week")
      this.projects = {}
      this.categories = ["home", "today", "this week"]
      this.currently_displayed = {Name:undefined, type:undefined}
  }

  setupUI(){
    let add_task_general_button = document.querySelector("#add_task_general")
    let home_button = document.querySelector("#home_button")
    let today_button = document.querySelector("#today_button")
    let this_week_button = document.querySelector("#this_week_button")
    let add_project_button = document.querySelector("#add_project_button")

    
    this.populate_category_screen.bind(this)
    add_task_general_button.addEventListener("click", this.define_task_creation_form.bind(this))
    home_button.addEventListener("click", (event) => {let category = event.target.innerText 
    this.populate_category_screen(category.toLowerCase())})
    today_button.addEventListener("click", (event) => {let category = event.target.innerText 
    this.populate_category_screen(category.toLowerCase())})
    this_week_button.addEventListener("click", (event) => {let category = event.target.innerText 
    this.populate_category_screen(category.toLowerCase())})
    add_project_button.addEventListener("click", this.add_project.bind(this))

    
    this.load_homepage.bind(this)
    this.load_homepage()
  }

  load_homepage(){
    this.define_task_creation_form()
    
    this.defineProjectsFromStorage.bind(this)
    this.defineProjectsFromStorage()
    this.defineCategoriesFromStorage.bind(this)
    this.defineCategoriesFromStorage()
  }

  define_task_creation_form(){
    let content = document.querySelector("#screencontent")
    content.replaceChildren();
    let task_creation_form = this.create_task_creation_form()
    content.append(task_creation_form)
  }

  defineProjectsFromStorage(){
    if(localStorage.getItem('projects')){
      let projects = JSON.parse(localStorage.getItem('projects'))
      for (const project of projects) {
        this.projects[project.name] = project
        this.add_project_div.bind(this)
        this.add_project_div(project.name)
      }
    } 
    else{
      return
    }

  }

  defineCategoriesFromStorage(){
    if(localStorage.getItem('tasks')){
      let tasks = JSON.parse(localStorage.getItem('tasks'))
      for (const task of tasks) {
        let categories = task.categories
        let projects = task.projects
        for (const category of Object.keys(categories)){
          /*
          switch (category) {
            case "home":
              this.home.tasks.push(task)
              break;
            case "today":
              tasks = this.today.tasks.push(task)
              break;
            case "this week":
              tasks = this.this_week.push(task)
          }
          */
         this[category].tasks.push(task)
        }
        if(Object.keys(projects).length > 0){
          for (const project of Object.keys(projects)){
            this.projects[project].tasks.push(task)
          }
        }        
      }
    } 
    else{
      return
    }
  }

  create_task_creation_form(){
    let form = document.createElement("form");
    form.setAttribute("id", "form");
    form.addEventListener("submit", this.add_task.bind(this))

    let title_input_label = document.createElement("label");
    title_input_label.textContent = "Enter task title: ";
    let title = document.createElement("input")
    title.type = 'text';
    title.id = 'title';
    title.placeholder = 'Run ect...';

    let date_input_label = document.createElement("label");
    date_input_label.textContent = "Enter task date: ";
    let date = document.createElement("input")
    date.type = 'date';
    date.id = 'date';

    let project_input_label = document.createElement("label");
    project_input_label.textContent = "Pick Project you want to add task to(optional): ";
    this.create_projects_select.bind(this)
    let project_select = this.create_projects_select()


    let submitButton = document.createElement("button");
    submitButton.setAttribute("type", "submit");
    submitButton.textContent = "Submit";


    form.append(title_input_label, title, date_input_label, date, project_input_label, project_select, submitButton );
    return form
}

  create_projects_select(){
  let options = this.projects
  let select = document.createElement("select")
  for (const projectName of Object.keys(options)) {
    let option = document.createElement("option")
    option.value = projectName
    option.innerText = projectName
    select.append(option)
  }
  const blank_option = document.createElement("option");
  blank_option.value = "";
  blank_option.text = ""; 
  blank_option.disabled = true;
  blank_option.hidden = true;


  select.insertBefore(blank_option, select.firstChild);
  select.selectedIndex = 0;
  select.id = "project"
  return select
  }

  add_task(event){
    event.preventDefault()
    let task = this.create_task()
    let category = undefined

    let now = new Date();
    let current_date = `${String(now.getFullYear()) + "-" + String(now.getMonth() + 1).padStart(2, '0')  + "-" + String(now.getDate()).padStart(2, '0')}`
    const DAYS_LEFT_IN_WEEK = 6
    
    if(task.date == current_date){
      category = "today"
    }
    else if(this.compare_if_two_dates_are_within_week_distance(task.date, current_date)){
      category = "this_week"
    }

    if(this.projects[task.project] == undefined && category == undefined){
      category = "home"
    }
    
    for(let project of Object.keys(task.projects)){
      if(this.projects[project] != undefined){
        task.projects[project] = this.projects[project].tasks.push(task) - 1
      }
    }

    task.categories[category] = this[category].tasks.push(task) - 1
    this.addObjectToLocalStorage("tasks", task)
    event.target.reset()
  }

  addObjectToLocalStorage(key, newObject) {
    
    const existingData = localStorage.getItem(key) || "[]";
    
    // 2. Parse the string back into a usable JavaScript array
    const dataArray = JSON.parse(existingData);
    
    // 3. Push your new object into the array
    dataArray.push(newObject)
    
    // 4. Convert the updated array back to a string and save it
    localStorage.setItem(key, JSON.stringify(dataArray))
  }

  deleteObjectFromLocalStorage(key, ObjectToDelete) {
    
    const existingData = localStorage.getItem(key) || "[]";
    
    // 2. Parse the string back into a usable JavaScript array
    let dataArray = JSON.parse(existingData);
    ObjectToDelete = JSON.stringify(ObjectToDelete);
    // 3. delte your new object from the array
    dataArray = dataArray.filter(task => task["title"] == ObjectToDelete["title"] && task["date"] == ObjectToDelete["date"]); 

 
    
    
    // 4. Convert the updated array back to a string and save it
    localStorage.setItem(key, JSON.stringify(dataArray))
  }

  create_task(){
    let task = new Task()
    let task_title = document.querySelector("#title").value
    let task_date = document.querySelector("#date").value
    let task_project = document.querySelector("#project").value
    task.title = task_title
    task.date = task_date
    task.projects[task_project] = undefined

    return task
  }

  compare_if_two_dates_are_within_week_distance(task_date, current_date){ 
    const date1 = new Date(task_date);
    const date2 = new Date(current_date);
    
    // 7 days * 24 hours * 60 minutes * 60 seconds * 1000 milliseconds
    const ONE_WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000; 
  
    const difference_in_ms = Math.abs(date1 - date2);
  
    return difference_in_ms <= ONE_WEEK_IN_MS;
  }

  add_project(){
    let project_name = prompt("Input project name")
    this.projects[project_name] = new TasksCategory(project_name)
    this.add_project_div.bind(this)
    this.add_project_div(project_name)
    this.addObjectToLocalStorage.bind(this)
    this.addObjectToLocalStorage("projects", this.projects[project_name])
  }

  add_project_div(project_name){
    let nav = document.querySelector("#nav")
    let project_div = document.createElement("div")
    project_div.innerText = project_name
    this.populate_category_screen.bind(this)
    project_div.addEventListener("click", (event) => {let category = event.target.innerText 
    this.populate_category_screen(category)})
    nav.append(project_div)  
  }

  populate_category_screen(category){
    if (this.categories.includes('category')){
      category = category.toLowerCase()
    }
    let content = document.querySelector("#screencontent")
    content.replaceChildren();
    let header = document.createElement("h1")
    header.innerText = event.target.innerText
    let table = this.create_table(category)

    let tasks = undefined
    if(this.projects[category] != undefined){
      tasks = this.projects[category].tasks
    }
    else{
      switch (category) {
        case "home":
          tasks = this.home.tasks
          break;
        case "today":
          tasks = this.today.tasks
          break;
        case "this week":
          tasks = this.this_week.tasks
      }
    }
    this.populate_category_table.bind(this)
    table = this.populate_category_table(table, tasks)

    content.append(header, table)
    
    if(this.categories.includes(category)){
      this.currently_displayed.type = "category"
    }
    else{
      this.currently_displayed.type = "project"
    }

    this.currently_displayed.Name = category
  }

  create_table(category){
    let table = document.createElement("table")
    table.id = category
    let thead = document.createElement("thead")
    let trow = document.createElement("tr")
    let title = document.createElement("th")
    title.innerText = "Task title"
    let date = document.createElement("th")
    date.innerText = "Task due date"
    
    trow.append(title, date)
    thead.append(trow)
    table.append(thead)
    
    return table
  }



  populate_category_table(table, tasks){
    for(const task of tasks){
      this.populate_table_row.bind(this)
      let table_row = this.populate_table_row(task)
      table.append(table_row)
    }
    return table
  }

  populate_table_row(task){
      let table_row = document.createElement("tr")

      let task_title = document.createElement("td")
      task_title.innerText = task.title

      let task_date = document.createElement("td")
      task_date.innerText = task.date

      let task_complete_status = document.createElement("td")
      let task_complete_status_button = document.createElement("input")
      task_complete_status_button.type = "radio"
      task_complete_status_button.addEventListener("click", () => this.handle_change_of_complete_status(task, task_title, task_date))
      task_complete_status.append(task_complete_status_button)
      if(task.completed == true){
        this.handle_change_of_complete_status(task, task_title, task_date)
      }

      let task_delete = document.createElement("td")
      let task_delete_button = document.createElement("button")
      this.handleTaskDeletion.bind(this)
      task_delete_button.addEventListener("click", () => this.handleTaskDeletion(task))

      table_row.append(task_title, task_date, task_complete_status)
      return table_row
  }

  handle_change_of_complete_status(task, task_title, task_date){
    this.deleteObjectFromLocalStorage("tasks", task)
    if(task.completed == false){
      task.completed = true
      task_title.classList.add("completed")
      task_date.classList.add("completed")
    }
    else{
      task.completed = false
      task_title.classList.remove("completed")
      task_date.classList.remove("completed")
    }
    this.addObjectToLocalStorage("tasks", task)
  }

  handleTaskDeletion(task){
    this.delete_task.bind(this)
    this.delete_task(task)
    deleteObjectFromLocalStorage(task)
    

    this.populate_category_screen(this.currently_displayed[Name])
  }

  delete_task(task){
    for (const [category, index_in_category] of Object.entries(tasks.categories)) {
      this[category].splice(index_in_category, 1);
    }
    for (const [project, index_in_project] of Object.entries(tasks.projects)) {
      this.projects[project].splice(index_in_project, 1);
    }
  }
}