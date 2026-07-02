const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getAllTasks = async (req, res) => {
  try {
    const { completed, sort } = req.query;
    const where = {};
    if (completed === "true") where.completed = true;
    else if (completed === "false") where.completed = false;

    const orderBy = {};
    if (sort === "oldest") orderBy.createdAt = "asc";
    else orderBy.createdAt = "desc";

    const tasks = await prisma.task.findMany({ where, orderBy });
    res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({ where: { id: Number(id) } });
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    res.status(500).json({ error: "Failed to fetch task" });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description || null,
        priority: priority || "medium",
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });
    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority, dueDate } = req.body;

    const existing = await prisma.task.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ error: "Task not found" });

    const data = {};
    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ error: "Title cannot be empty" });
      data.title = title.trim();
    }
    if (description !== undefined) data.description = description;
    if (completed !== undefined) data.completed = completed;
    if (priority !== undefined) data.priority = priority;
    if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

    const task = await prisma.task.update({
      where: { id: Number(id) },
      data,
    });
    res.json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
};

exports.toggleComplete = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.task.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ error: "Task not found" });

    const task = await prisma.task.update({
      where: { id: Number(id) },
      data: { completed: !existing.completed },
    });
    res.json(task);
  } catch (error) {
    console.error("Error toggling task:", error);
    res.status(500).json({ error: "Failed to toggle task" });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.task.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ error: "Task not found" });

    await prisma.task.delete({ where: { id: Number(id) } });
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
};
