import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const myTasks = await prisma.task.findMany({
      where: {
        assigneeId: userId
      },
      include: {
        project: { select: { id: true, name: true } }
      }
    });

    const now = new Date();
    
    const overdueTasks = myTasks.filter(task => task.dueDate && task.dueDate < now && task.status !== 'DONE');
    const todoTasks = myTasks.filter(t => t.status === 'TODO');
    const inProgressTasks = myTasks.filter(t => t.status === 'IN_PROGRESS');
    const doneTasks = myTasks.filter(t => t.status === 'DONE');

    res.json({
      totalTasks: myTasks.length,
      overdue: overdueTasks.length,
      statusCounts: {
        TODO: todoTasks.length,
        IN_PROGRESS: inProgressTasks.length,
        DONE: doneTasks.length
      },
      overdueTasks,
      recentTasks: myTasks.slice(0, 5) // just sending all for now, maybe sort by created
    });

  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update task
router.patch('/task/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const taskId = req.params.id;
    const { status, title, description, assigneeId } = req.body;

    // Check if user is part of the project the task belongs to
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true }
    });

    if (!task) return res.status(404).json({ error: 'Task not found' });

    const member = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId: task.projectId, userId }
      }
    });

    if (!member) return res.status(403).json({ error: 'Access denied' });

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        status, title, description, assigneeId
      }
    });

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
