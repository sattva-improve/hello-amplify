import { useState, useEffect } from 'react'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../amplify/data/resource'
import './App.css'

// GraphQLクライアントを生成
const client = generateClient<Schema>()

function App() {
  const [todos, setTodos] = useState<Schema['Todo']['type'][]>([])
  const [newTodo, setNewTodo] = useState('')

  // Todoリストを取得
  useEffect(() => {
    const subscription = client.models.Todo.observeQuery().subscribe({
      next: ({ items }) => setTodos([...items]),
    })
    return () => subscription.unsubscribe()
  }, [])

  // 新しいTodoを作成
  const createTodo = async () => {
    if (!newTodo.trim()) return
    await client.models.Todo.create({ content: newTodo })
    setNewTodo('')
  }

  // Todoを削除
  const deleteTodo = async (id: string) => {
    await client.models.Todo.delete({ id })
  }

  return (
    <div className="app">
      <h1>📝 Amplify Todo App</h1>
      
      <div className="input-group">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="新しいTodoを入力..."
          onKeyDown={(e) => e.key === 'Enter' && createTodo()}
        />
        <button onClick={createTodo}>追加</button>
      </div>

      <ul className="todo-list">
        {todos.map((todo) => (
          <li key={todo.id}>
            <span>{todo.content}</span>
            <button onClick={() => deleteTodo(todo.id)} className="delete-btn">
              🗑️
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="empty-message">Todoがありません。追加してみましょう！</p>
      )}
    </div>
  )
}

export default App
