// framework.js

(function(global) {
  // ==== Framework core ====

  // Create real DOM element from virtual node
  function createElement(vnode) {
    if (typeof vnode === "string") {
      return document.createTextNode(vnode);
    }

    const el = document.createElement(vnode.tag);

    // Set attributes
    if (vnode.attrs) {
      for (const [k,v] of Object.entries(vnode.attrs)) {
        el.setAttribute(k, v);
      }
    }

    // Add event listeners from attrs starting with 'on'
    if (vnode.attrs) {
      for (const [k,v] of Object.entries(vnode.attrs)) {
        if (k.startsWith("on") && typeof v === "function") {
          const eventName = k.slice(2).toLowerCase();
          Framework._addCustomEvent(el, eventName, v);
        }
      }
    }

    // Append children recursively
    if (vnode.children) {
      vnode.children.forEach(child => {
        el.appendChild(createElement(child));
      });
    }

    return el;
  }

  // Diff and patch real DOM based on old and new virtual DOM
  function updateElement(parent, newNode, oldNode, index = 0) {
    if (!oldNode) {
      parent.appendChild(createElement(newNode));
    } else if (!newNode) {
      parent.removeChild(parent.childNodes[index]);
    } else if (changed(newNode, oldNode)) {
      parent.replaceChild(createElement(newNode), parent.childNodes[index]);
    } else if (newNode.tag) {
      const newLength = newNode.children ? newNode.children.length : 0;
      const oldLength = oldNode.children ? oldNode.children.length : 0;
      for (let i = 0; i < Math.max(newLength, oldLength); i++) {
        updateElement(
          parent.childNodes[index],
          newNode.children ? newNode.children[i] : undefined,
          oldNode.children ? oldNode.children[i] : undefined,
          i
        );
      }
    }
  }

  // Helper to check if nodes changed
  function changed(node1, node2) {
    return (
      typeof node1 !== typeof node2 ||
      (typeof node1 === "string" && node1 !== node2) ||
      node1.tag !== node2.tag ||
      hasDifferentAttrs(node1.attrs, node2.attrs)
    );
  }

  function hasDifferentAttrs(attrs1 = {}, attrs2 = {}) {
    const keys1 = Object.keys(attrs1);
    const keys2 = Object.keys(attrs2);
    if (keys1.length !== keys2.length) return true;
    for (let key of keys1) {
      if (attrs1[key] !== attrs2[key]) return true;
    }
    return false;
  }

  // ==== State management ====

  const state = {
    data: {},
    listeners: [],
    set(newData) {
      this.data = {...this.data, ...newData};
      this.listeners.forEach(cb => cb(this.data));
    },
    subscribe(cb) {
      this.listeners.push(cb);
      // Return unsubscribe function
      return () => {
        this.listeners = this.listeners.filter(fn => fn !== cb);
      };
    },
    get() {
      return this.data;
    }
  };

  // ==== Routing system (hash based) ====

  let routeListeners = [];

  function onRouteChange(cb) {
    routeListeners.push(cb);
  }

  function updateRoute() {
    const hash = window.location.hash.slice(1);
    routeListeners.forEach(cb => cb(hash));
  }

  window.addEventListener("hashchange", updateRoute);

  // Initialize route on load
  window.addEventListener("load", updateRoute);

  // ==== Event Handling (custom) ====

  // We build a map from element to events to handlers,
  // use a single event listener per event type on document,
  // and delegate events manually.

  const eventRegistry = {};

  function _addCustomEvent(el, eventName, handler) {
    if (!eventRegistry[eventName]) {
      eventRegistry[eventName] = [];
      // Attach global listener once
      document.addEventListener(eventName, eventHandler, true);
    }
    eventRegistry[eventName].push({el, handler});
  }

  function eventHandler(e) {
    const handlers = eventRegistry[e.type];
    if (!handlers) return;
    for (const {el, handler} of handlers) {
      if (el === e.target || el.contains(e.target)) {
        handler.call(el, e);
      }
    }
  }

  // ==== Framework API exposed ====

  const Framework = {
    createElement,
    updateElement,
    state,
    onRouteChange,
    _addCustomEvent,
  };

  // Export as global variable
  global.Framework = Framework;

})(window);
