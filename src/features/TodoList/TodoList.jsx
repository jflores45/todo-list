import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import TodoListItem from "./TodoListItem";
import styles from './TodoList.module.css';

function TodoList({ todoList, onCompleteTodo, onUpdateTodo, isLoading }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const filteredTodoList = todoList.filter(
    (todo) => todo.isCompleted === false
  );

  const itemsPerPage = 15;
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const indexOfFirstTodo = (currentPage - 1) * itemsPerPage;
  const totalPages = Math.ceil(filteredTodoList.length / itemsPerPage);
  const paginatedTodos = filteredTodoList.slice(
    indexOfFirstTodo,
    indexOfFirstTodo + itemsPerPage
  );

  useEffect(() => {
    if (totalPages > 0) {
      if (
        isNaN(currentPage) ||
        currentPage < 1 ||
        currentPage > totalPages
      ) {
        navigate("/");
      }
    }
  }, [currentPage, totalPages, navigate]);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setSearchParams({ page: currentPage - 1 });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setSearchParams({ page: currentPage + 1 });
    }
  };

  return (
    <>
      {isLoading ? (
        <p>Todo list loading...</p>
      ) : (
        <>
          {filteredTodoList.length === 0 ? (
            <p>Add todo above to get started</p>
          ) : (
            <>
              <ul className={styles.list}>
                {paginatedTodos.map((todo) => (
                  <TodoListItem 
                    key={todo.id} 
                    todo={todo} 
                    onCompleteTodo={onCompleteTodo}
                    onUpdateTodo={onUpdateTodo}
                  /> 
                ))}
              </ul>

              <div className={styles.paginationControls}>
                <button
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}

export default TodoList;