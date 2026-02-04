import { useDispatch, useSelector } from "react-redux";
import { Card } from "primereact/card";
import { getAllTodos } from "../store/todoSlice";
import { getAllExpenses } from "../store/expenseSlice";
import { useEffect } from "react";
// import { Chart } from "primereact/chart";

function Dashboard() {
  const dispatch = useDispatch();

  const { todos, isTodoLoading, todoError } = useSelector(
    (state) => state.todo,
  );

  const { totalExpenses, isExpensesLoading, expensesError } = useSelector(
    (state) => state.expense,
  );

  useEffect(() => {
    dispatch(getAllTodos());
    dispatch(getAllExpenses());
  }, [dispatch]);

  const formatDate = (date) => new Date(date).toISOString().split("T")[0];

  const today = formatDate(new Date());

  const todoList = Array.isArray(todos)
    ? todos
    : todos?.data || todos?.todos || [];

  const todaysTodos = todoList.filter(
    (todo) => formatDate(todo.date) === today,
  );

  return (
    <div className="min-h-screen bg-gradient-to-br gap-5 from-gray-50 via-blue-50 to-indigo-100 p-6 flex flex-col md:flex-row items-center justify-center">
      {/* TODAY'S TODOS */}
      <Card className="w-full max-w-2xl shadow-2xl rounded-3xl p-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Today's Todos</h1>

        {isTodoLoading && (
          <p className="mt-6 text-gray-500">Loading todos...</p>
        )}

        {todoError && <p className="mt-6 text-red-500">{todoError}</p>}

        {!isTodoLoading && todaysTodos.length === 0 && (
          <p className="mt-6 text-gray-500">No todos for today </p>
        )}

        <ul className="mt-6 space-y-3">
          {todaysTodos.map((todo) => (
            <li
              key={todo.id}
              className="bg-blue-50 text-gray-800 px-4 py-3 rounded-xl shadow-sm"
            >
              {todo.todo}
              {/* {todo.status} */}
            </li>
          ))}
        </ul>
      </Card>

      {/* TOTAL EXPENSES */}
      <Card className="w-full max-w-2xl shadow-2xl rounded-3xl p-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Total Expense</h1>

        {isExpensesLoading && (
          <p className="mt-6 text-gray-500">Loading expenses...</p>
        )}

        {expensesError && <p className="mt-6 text-red-500">{expensesError}</p>}

        {!isExpensesLoading && (
          <p className="text-3xl text-black mt-6 font-semibold">
            ₹ {totalExpenses}
          </p>
        )}
      </Card>
    </div>
  );
}

export default Dashboard;
