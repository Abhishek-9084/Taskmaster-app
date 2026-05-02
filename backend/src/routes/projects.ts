import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get all projects for the logged-in user
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const projects = await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: userId
          }
        }
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new project (creator becomes ADMIN)
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, description } = req.body;

    const project = await prisma.project.create({
      data: {
        name,
        description,
        members: {
          create: {
            userId,
            role: 'ADMIN'
          }
        }
      }
    });

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get project details
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const projectId = req.params.id;

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        members: {
          some: { userId }
        }
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } }
          }
        },
        tasks: {
          include: {
            assignee: { select: { id: true, name: true } }
          }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found or access denied' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a member to a project (Admin only)
router.post('/:id/members', authenticate, async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const projectId = req.params.id;
    const { email, role } = req.body; // email of the user to add

    // Verify if requester is ADMIN
    const adminMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: adminId
        }
      }
    });

    if (!adminMember || adminMember.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can add members' });
    }

    // Find the user to add
    const userToAdd = await prisma.user.findUnique({ where: { email } });
    if (!userToAdd) {
      return res.status(404).json({ error: 'User not found with this email' });
    }

    const newMember = await prisma.projectMember.create({
      data: {
        projectId,
        userId: userToAdd.id,
        role: role || 'MEMBER'
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    res.json(newMember);
  } catch (error) {
    res.status(500).json({ error: 'Server error or user already in project' });
  }
});

// Create a task in a project
router.post('/:id/tasks', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const projectId = req.params.id;
    const { title, description, status, dueDate, assigneeId } = req.body;

    // Verify user is part of the project
    const member = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: { projectId, userId }
      }
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        assigneeId
      },
      include: {
        assignee: { select: { id: true, name: true } }
      }
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
