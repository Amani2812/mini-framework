# Mini JavaScript Framework Documentation

## Overview

This framework allows you to create DOM elements using a JSON-like virtual DOM structure, manage app state globally, handle routing by syncing the URL hash with app state, and handle events with a custom event system.

### Features

- **DOM Abstraction:** Create DOM elements from JSON objects describing tags, attributes, events, and children.
- **Virtual DOM diffing:** Efficiently update the real DOM only where needed.
- **State Management:** Global reactive state with `subscribe` and `set` methods.
- **Routing System:** Hash-based URL routing synced with app state.
- **Event Handling:** Custom event system abstracting `addEventListener`.

---

## How to Use the Framework

### Creating Elements

Use a JSON object to represent your elements.

Example:

```js
const vnode = {
  tag: "div",
  attrs: { class: "container" },
  children: [
    {
      tag: "button",
      attrs: {
        onclick: () => alert("Clicked!"),
        id: "my-button"
      },
      children: ["Click me"]
    }
  ]
};
const domElement = Framework.createElement(vnode);
document.body.appendChild(domElement);
