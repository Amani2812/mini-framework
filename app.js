// app.js

const {createElement, updateElement, state, onRouteChange, _addCustomEvent} = Framework;

const TODO_FILTERS = {
  all: () => true,
  active: todo => !todo.completed,
  completed: todo => todo.completed
};

let oldVTree = null;

// Global app state
state.set({
  todos: [],
  filter: 'all',
  editingId: null,
});

// Helper: generate unique id
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// Build virtual DOM tree for the app
function view(stateData) {
  const todos = stateData.todos;
  const filter = stateData.filter;
  const editingId = stateData.editingId;

  const filteredTodos = todos.filter(TODO_FILTERS[filter]);

  return {
    tag: "section",
    attrs: {class: "todoapp"},
    children: [
      headerView(),
      mainView(filteredTodos, todos.length, filter, editingId),
      footerView(todos.length, todos.filter(t => !t.completed).length, filter)
    ]
  };
}

function headerView() {
  return {
    tag: "header",
    attrs: {class: "header"},
    children: [
      {
        tag: "h1",
        children: ["todos"]
      },
      {
        tag: "input",
        attrs: {
          class: "new-todo",
          placeholder: "What needs to be done?",
          autofocus: true,
          onkeyup: newTodoKeyUp,
        }
      }
    ]
  };
}

function mainView(todos, totalCount, filter, editingId) {
  if (totalCount === 0) return {tag: "section", attrs: {class: "main"}, children: []};

  return {
    tag: "section",
    attrs: {class: "main"},
    children: [
      {
        tag: "input",
        attrs: {
          id: "toggle-all",
          class: "toggle-all",
          type: "checkbox",
          checked: todos.length === totalCount,
          onchange: toggleAll,
        }
      },
      {
        tag: "label",
        attrs: {for: "toggle-all"},
        children: ["Mark all as complete"]
      },
      {
        tag: "ul",
        attrs: {class: "todo-list"},
        children: todos.map(todo => todoView(todo, editingId))
      }
    ]
  };
}

function todoView(todo, editingId) {
  const editing = todo.id === editingId;

  return {
    tag: "li",
    attrs: {
      class: (todo.completed ? "completed " : "") + (editing ? "editing" : ""),
    },
    children: [
      {
        tag: "div",
        attrs: {class: "view"},
        children: [
          {
            tag: "input",
            attrs: {
              class: "toggle",
              type: "checkbox",
              checked: todo.completed,
              onchange: e => toggleTodo(todo.id, e),
            }
          },
          {
            tag: "label",
            attrs: {
              ondblclick: e => editTodo(todo.id),
            },
            children: [todo.title]
          },
          {
            tag: "button",
            attrs: {
              class: "destroy",
              onclick: e => removeTodo(todo.id),
            }
          }
        ]
      },
      editing && {
        tag: "input",
        attrs: {
          class: "edit",
          value: todo.title,
          onkeyup: e => editKeyUp(todo.id, e),
          onblur: e => cancelEdit(),
          autofocus: true,
        }
      }
    ].filter(Boolean)
  };
}

function footerView(totalCount, activeCount, filter) {
  if (totalCount === 0) return {tag: "footer", attrs: {class: "footer"}, children: []};

  return {
    tag: "footer",
    attrs: {class: "footer"},
    children: [
      {
        tag: "span",
        attrs: {class: "todo-count"},
        children: [`${activeCount} item${activeCount !== 1 ? 's' : ''} left`]
      },
      {
        tag: "ul",
        attrs: {class: "filters"},
        children: ["all", "active", "completed"].map(f => ({
          tag: "li",
          attrs: {
            class: filter === f ? "selected" : "",
            onclick: () => setFilter(f)
          },
          children: [capitalize(f)]
        }))
      },
      activeCount < totalCount ? {
        tag: "button",
        attrs: {
          class: "clear-completed",
          onclick: clearCompleted
        },
        children: ["Clear completed"]
      } : null
    ].filter(Boolean)
  };
}

function capitalize(s) {
  return s[0].toUpperCase() + s.slice(1);
}

// Event handlers:

function newTodoKeyUp(e) {
  if (e.key === "Enter") {
    const val = e.target.value.trim();
    if (val) {
      const todos = state.get().todos.slice();
      todos.push({id: generateId(), title: val, completed: false});
      state.set({todos});
      e.target.value = "";
    }
  }
}

function toggleAll(e) {
  const checked = e.target.checked;
  const todos = state.get().todos.map(t => ({...t, completed: checked}));
  state.set({todos});
}

function toggleTodo(id, e) {
  const todos = state.get().todos.map(t =>
    t.id === id ? {...t, completed: e.target.checked} : t
  );
  state.set({todos});
}

function removeTodo(id) {
  const todos = state.get().todos.filter(t => t.id !== id);
  state.set({todos});
}

function setFilter(filter) {
  state.set({filter});
  window.location.hash = filter;
}

function clearCompleted() {
  const todos = state.get().todos.filter(t => !t.completed);
  state.set({todos});
}

function editTodo(id) {
  state.set({editingId: id});
}

function cancelEdit() {
  state.set({editingId: null});
}

function editKeyUp(id, e) {
  if (e.key === "Enter") {
    const val = e.target.value.trim();
    if (val) {
      const todos = state.get().todos.map(t =>
        t.id === id ? {...t, title: val} : t
      );
      state.set({todos, editingId: null});
    } else {
      removeTodo(id);
      state.set({editingId: null});
    }
  } else if (e.key === "Escape") {
    state.set({editingId: null});
  }
}

// Render function

function render() {
  const newVTree = view(state.get());
  const app = document.getElementById("app");
  if (!oldVTree) {
    app.appendChild(createElement(newVTree));
  } else {
    updateElement(app, newVTree, oldVTree);
  }
  oldVTree = newVTree;
}

// Subscribe to state changes to rerender
state.subscribe(render);

// Subscribe to route changes to set filter
onRouteChange(hash => {
  if (hash === "active" || hash === "completed" || hash === "all") {
    setFilter(hash);
  } else {
    setFilter("all");
  }
});

// Initial render
render();
