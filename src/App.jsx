import './App.css';
import { useState, useEffect, useCallback, useReducer } from 'react';
import { Routes, Route } from "react-router-dom";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
// import TodoList from './features/TodoList/TodoList';
// import TodoForm from './features/TodoForm';
// import TodosViewForm from './features/TodoViewForm';
import TodoPage from './pages/TodoPage';
import Header from './shared/Header';
import styles from './App.module.css';
import {
  reducer as todosReducer,
  actions as todoActions,
  initialState as initialTodosState,
} from './reducers/todos.reducer';

const url = `https://api.airtable.com/v0/${import.meta.env.VITE_BASE_ID}/${import.meta.env.VITE_TABLE_NAME}`;

function App() {
  // const [todoList, setTodoList] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);
  // const [isSaving, setIsSaving] = useState(false);
  // const [errorMessage, setErrorMessage] = useState("");
  const [sortField, setSortField] = useState("createdTime");
  const [sortDirection, setSortDirection] = useState("desc");
  const [queryString, setQueryString] = useState("");
  const [todoState, dispatch] = useReducer(todosReducer, initialTodosState);
  
  const token = `Bearer ${import.meta.env.VITE_PAT}`;

  const encodeUrl = useCallback(() => {
    let searchQuery = "";
    let sortQuery = `sort[0][field]=${sortField}&sort[0][direction]=${sortDirection}`;
  
    if (queryString) {
      searchQuery = `&filterByFormula=SEARCH("${queryString}",+title)`;
    }
  
    return encodeURI(`${url}?${sortQuery}${searchQuery}`);
  }, [sortField, sortDirection, queryString]);
  

  const airtableHeaders = {
    Authorization: token,
    'Content-Type': 'application/json',
  };
  
  function normalizeTodo(todo) {
    return {
      title: todo.title,
      isCompleted: todo.isCompleted ?? false,
    };
  }
  
  function buildPayload(todo, includeId = false) {
    const record = {
      fields: normalizeTodo(todo),
    };
  
    if (includeId) {
      record.id = todo.id;
    }
  
    return { records: [record] };
  }
  
  useEffect(() => {
    const fetchTodos = async () => {
        dispatch({ type: todoActions.fetchTodos });
        // setIsLoading(true);

        const options = {
          method: "GET", 
          headers: { 
            "Authorization": token,
          },
        };
  
        try {
          const resp = await fetch(encodeUrl(), options);

          if (!resp.ok){
            throw new Error(`Failed to fetch todos: ${resp.status} ${resp.statusText}`);
         }         
          const data = await resp.json();
         
          // const todosFromApi = data.records.map((record) => {
          //   const todo = {
          //     id: record.id,
          //     ...record.fields,
          //   };

          //   if(!todo.isCompleted){
          //      todo.isCompleted = false;
          //   }
          //   return todo;
          // })
          // setTodoList([...todosFromApi]);
          dispatch({
            type: todoActions.loadTodos,
            records: data.records,
          });
        }
        catch(error){
          // setErrorMessage(error.message);
          dispatch({
            type: todoActions.setLoadError,
            error,
          });
        }
        // finally{
        //   setIsLoading(false);
        // }
      };

      fetchTodos();

  }, [sortField, sortDirection, queryString]);


  const updateTodo = async (editedTodo) => {
    dispatch({
      type: todoActions.updateTodo,
      editedTodo,
    });
  
    
    const payload = buildPayload(editedTodo, true);

    const options = {
        method: "PATCH",
        headers: airtableHeaders,
        body: JSON.stringify(payload),
    };

    try {
        // setIsSaving(true);
        dispatch({ type: todoActions.startRequest });

        const resp = await fetch(encodeUrl(), options);
        
        if (!resp.ok) {
          throw new Error("Failed to update todo");
        }
    }
    catch (error) {
      // console.log(error);
      // setErrorMessage(`${error.message}. Reverting todo...`);

      // const revertedTodos = todoList.map((todo) =>
      //   todo.id === originalTodo.id ? originalTodo : todo
      // );

      // setTodoList([...revertedTodos]);
      dispatch({
        type: todoActions.revertTodo,
        editedTodo,
        error,
      });

    } finally {
      // setIsSaving(false);
      dispatch({ type: todoActions.endRequest });
    }
  }

  const addTodo = async (newTodo) => {

    const payload = buildPayload(newTodo);

    const options = {
      method: 'POST',
      headers: airtableHeaders,
      body: JSON.stringify(payload),
    };

    try {
      // setIsSaving(true);
      dispatch({ type: todoActions.startRequest });

      const resp = await fetch(encodeUrl(), options);

      if (!resp.ok){
        throw new Error("Failed to POST");
      }
      const { records } = await resp.json();

      // const savedTodo = {
      //   id: records[0].id,
      //   ...records[0].fields,
      // }

      // if (!records[0].fields.isCompleted) {
      //   savedTodo.isCompleted = false;
      // }
      // setTodoList([...todoList, savedTodo]);

        dispatch({
          type: todoActions.addTodo,
          record: records[0],
        });
  
     } catch(error){
      console.log(error);
      // setErrorMessage(error.message);
      dispatch({
        type: todoActions.setLoadError,
        error,
      });
     } finally{
      // setIsSaving(false);
      dispatch({ type: todoActions.endRequest });
     }
  };

  const completeTodo = async (id) => {

    dispatch({
        type: todoActions.completeTodo,
        id,
    });
    const originalTodo = todoState.todoList.find((todo) => todo.id === id);

    // const updateTodos = todoList.map((todo) =>
    //  todo.id === id ? { ...todo, isCompleted: true } : todo
    // );

    // setTodoList(updateTodos);

    const payload = buildPayload({ ...originalTodo, isCompleted: true }, true);

    const options = {
      method: "PATCH",
      headers: airtableHeaders,
      body: JSON.stringify(payload),
    };
  
    try {
      const resp = await fetch(encodeUrl(), options);
  
      if (!resp.ok) {
        throw new Error("Failed to complete todo");
      }
    } catch (error) {
      console.log(error);
      // setErrorMessage(`${error.message}. Reverting todo...`);
  
      // const revertedTodos = todoList.map((todo) =>
      //   todo.id === originalTodo.id ? originalTodo : todo
      // );
  
      // setTodoList(revertedTodos);
      dispatch({
        type: todoActions.revertTodo,
        editedTodo: originalTodo,
        error,
     });
    }
  }

  return (
        <div className={styles.app}>
            <Header/>
            {/* <h1>My Todos</h1> */}
            {/* <TodoForm onAddTodo={addTodo} isSaving={todoState.isSaving}/>
            <TodoList todoList={todoState.todoList} isLoading={todoState.isLoading} onCompleteTodo={completeTodo} onUpdateTodo={updateTodo} />
            <TodosViewForm sortDirection={sortDirection} setSortDirection={setSortDirection} sortField={sortField} setSortField={setSortField} queryString={queryString} setQueryString={setQueryString}/> */}
            
            <Routes>
                <Route
                  path="/"
                  element={
                    <TodoPage
                      addTodo={addTodo}
                      isSaving={todoState.isSaving}
                      todoList={todoState.todoList}
                      isLoading={todoState.isLoading}
                      onCompleteTodo={completeTodo}
                      onUpdateTodo={updateTodo}
                      sortField={sortField}
                      setSortField={setSortField}
                      sortDirection={sortDirection}
                      setSortDirection={setSortDirection}
                      queryString={queryString}
                      setQueryString={setQueryString}
                    />
                  }
                />
                <Route path="/about" element={<About />} />

                <Route path="*" element={<NotFound />} />
            </Routes>
            
            {todoState.errorMessage ? (
              <div className={styles.error}>
                  <hr/>
                  <p>{todoState.errorMessage}</p>
                  <button onClick={() => dispatch({ type: todoActions.clearError })}>dismiss</button>
              </div>
              ) : null}
        </div>
  );
}

export default App

