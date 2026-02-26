import TodoList from '../features/TodoList/TodoList';
import TodoForm from '../features/TodoForm';
import TodosViewForm from '../features/TodoViewForm';

function TodoPage ({
    addTodo, 
    isSaving, 
    todoList, 
    isLoading, 
    onCompleteTodo, 
    onUpdateTodo,
    sortDirection,
    setSortDirection,
    sortField, 
    setSortField,
    queryString,
    setQueryString,
}) {

    return (
        <>
            <TodoForm onAddTodo={addTodo} isSaving={isSaving}/>
            <TodoList 
                todoList={todoList} 
                isLoading={isLoading} 
                onCompleteTodo={onCompleteTodo} 
                onUpdateTodo={onUpdateTodo} 
            />
            <TodosViewForm 
                sortDirection={sortDirection} 
                setSortDirection={setSortDirection} 
                sortField={sortField} 
                setSortField={setSortField} 
                queryString={queryString} 
                setQueryString={setQueryString}
            />
        </>
        
    );     
}

export default TodoPage;