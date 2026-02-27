<script setup lang="ts">
import { ref } from 'vue'
import { useTodosStore } from '../stores/todos'

const todos = useTodosStore()
const newText = ref('')

function add() {
  todos.add(newText.value)
  newText.value = ''
}
</script>

<template>
  <div class="todo-list">
    <div class="todo-input-row">
      <input
        v-model="newText"
        class="todo-input"
        placeholder="本番茄钟要完成..."
        maxlength="40"
        @keyup.enter="add"
      />
      <button class="todo-add-btn" :disabled="!newText.trim()" @click="add">
        添加
      </button>
    </div>
    <ul class="todo-items">
      <li
        v-for="item in todos.items"
        :key="item.id"
        class="todo-item"
        :class="{ 'todo-item--done': item.done }"
      >
        <label class="todo-check">
          <input
            type="checkbox"
            :checked="item.done"
            @change="todos.toggle(item.id)"
          />
          <span class="todo-text">{{ item.text }}</span>
        </label>
        <button class="todo-remove" @click="todos.remove(item.id)">×</button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.todo-list {
  width: 100%;
  max-width: 320px;
}

.todo-input-row {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.todo-input {
  flex: 1;
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(232, 201, 122, 0.2);
  border-radius: 8px;
  color: #f0e6d8;
  font-size: 0.9rem;
}

.todo-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.todo-add-btn {
  padding: 0.5rem 0.75rem;
  background: rgba(232, 201, 122, 0.2);
  border: 1px solid rgba(232, 201, 122, 0.3);
  border-radius: 8px;
  color: #e8c97a;
  font-size: 0.85rem;
  cursor: pointer;
}

.todo-add-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.todo-items {
  list-style: none;
  margin: 0;
  padding: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.4rem 0.5rem;
  border-radius: 6px;
  margin-bottom: 0.25rem;
  background: rgba(255, 255, 255, 0.03);
}

.todo-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  flex: 1;
}

.todo-check input {
  accent-color: #e8c97a;
}

.todo-text {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.85);
}

.todo-item--done .todo-text {
  text-decoration: line-through;
  color: rgba(255, 255, 255, 0.5);
}

.todo-remove {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.4);
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0 0.25rem;
}

.todo-remove:hover {
  color: #e88a8a;
}
</style>
