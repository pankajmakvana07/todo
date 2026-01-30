const Todo = require("../models/Todo");

// Get all todos for authenticated user
exports.getAllTodos = async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.userId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      todos: todos.map((todo) => ({
        id: todo._id,
        todo: todo.todo,
        description: todo.description,
        date: todo.date,
        status: todo.status,
        createdAt: todo.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get todos error:", error);
    res.status(500).json({ message: error.message || "Failed to fetch todos" });
  }
};

// Create new todo
exports.createTodo = async (req, res) => {
  try {
    const { todo, description, date } = req.body;

    // Validation
    if (!todo || !date) {
      return res
        .status(400)
        .json({ message: "Todo and date are required" });
    }

    const newTodo = new Todo({
      todo,
      description: description || "",
      date,
      userId: req.userId,
      status: "pending",
    });

    await newTodo.save();

    res.status(201).json({
      message: "Todo created successfully",
      todo: {
        id: newTodo._id,
        todo: newTodo.todo,
        description: newTodo.description,
        date: newTodo.date,
        status: newTodo.status,
        createdAt: newTodo.createdAt,
      },
    });
  } catch (error) {
    console.error("Create todo error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to create todo" });
  }
};

// Update todo
exports.updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { todo, description, date, status } = req.body;

    const existingTodo = await Todo.findById(id);

    if (!existingTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    if (existingTodo.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this todo" });
    }

    if (todo) existingTodo.todo = todo;
    if (description !== undefined) existingTodo.description = description;
    if (date) existingTodo.date = date;
    if (status) existingTodo.status = status;

    await existingTodo.save();

    res.status(200).json({
      message: "Todo updated successfully",
      todo: {
        id: existingTodo._id,
        todo: existingTodo.todo,
        description: existingTodo.description,
        date: existingTodo.date,
        status: existingTodo.status,
        createdAt: existingTodo.createdAt,
      },
    });
  } catch (error) {
    console.error("Update todo error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to update todo" });
  }
};

// Delete todo
exports.deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    if (todo.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this todo" });
    }

    await Todo.findByIdAndDelete(id);

    res.status(200).json({ message: "Todo deleted successfully" });
  } catch (error) {
    console.error("Delete todo error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to delete todo" });
  }
};
