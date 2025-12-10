import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import session from "express-session";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import {
  registerStudentSchema, loginSchema, insertDisciplinaSchema, insertSubnucleoSchema,
} from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

declare module "express-session" {
  interface SessionData {
    userId: string | number;
    userRole: "STUDENT" | "MONITOR" | "ADMIN";
    userName: string;
    userEmail: string;
    subnucleoId?: number | null;
  }
}

function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: "Não autenticado" });
  }
}

function isAdminOrMonitor(req: Request, res: Response, next: NextFunction) {
  if (req.session.userRole === "ADMIN" || req.session.userRole === "MONITOR") {
    next();
  } else {
    res.status(403).json({ message: "Acesso negado" });
  }
}

function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session.userRole === "ADMIN") {
    next();
  } else {
    res.status(403).json({ message: "Acesso negado" });
  }
}

export async function registerRoutes(server: Server, app: Express): Promise<void> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({
        checkPeriod: 86400000,
      }),
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    })
  );

  // ==================== AUTH ====================
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerStudentSchema.parse(req.body);

      const existing = await storage.getStudentByEmail(data.email);
      if (existing) {
        return res.status(400).json({ message: "Email já cadastrado" });
      }

      const { student, generatedPassword } = await storage.createStudent(data);

      // TODO: Send email with generated password
      console.log(`Nova matrícula: ${student.email}, senha: ${generatedPassword}`);

      res.status(201).json({
        message: "Matrícula realizada com sucesso",
        studentId: student.id,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Erro no registro:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);

      // Try student first
      const student = await storage.getStudentByEmail(email);
      if (student) {
        const valid = await bcrypt.compare(password, student.password);
        if (valid) {
          req.session.userId = student.id;
          req.session.userRole = "STUDENT";
          req.session.userName = student.name;
          req.session.userEmail = student.email;
          req.session.subnucleoId = student.subnucleoId;
          return res.json({
            user: {
              id: student.id,
              name: student.name,
              email: student.email,
              role: "STUDENT",
            },
          });
        }
      }

      // Try monitor
      const monitor = await storage.getMonitorByEmail(email);
      if (monitor) {
        const valid = await bcrypt.compare(password, monitor.password);
        if (valid) {
          req.session.userId = monitor.id;
          req.session.userRole = "MONITOR";
          req.session.userName = monitor.nome;
          req.session.userEmail = monitor.email;
          req.session.subnucleoId = monitor.subnucleoId;
          return res.json({
            user: {
              id: monitor.id,
              name: monitor.nome,
              email: monitor.email,
              role: "MONITOR",
              subnucleoId: monitor.subnucleoId,
            },
          });
        }
      }

      // Try diretoria
      const diretor = await storage.getDiretoriaByEmail(email);
      if (diretor) {
        const valid = await bcrypt.compare(password, diretor.password);
        if (valid) {
          req.session.userId = diretor.id;
          req.session.userRole = "ADMIN";
          req.session.userName = diretor.nome;
          req.session.userEmail = diretor.email;
          return res.json({
            user: {
              id: diretor.id,
              name: diretor.nome,
              email: diretor.email,
              role: "ADMIN",
            },
          });
        }
      }

      res.status(401).json({ message: "Email ou senha incorretos" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Erro no login:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/auth/me", (req, res) => {
    if (req.session.userId) {
      res.json({
        user: {
          id: req.session.userId,
          name: req.session.userName,
          email: req.session.userEmail,
          role: req.session.userRole,
          subnucleoId: req.session.subnucleoId,
        },
      });
    } else {
      res.status(401).json({ message: "Não autenticado" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Erro ao fazer logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logout realizado com sucesso" });
    });
  });

  // ==================== PUBLIC ====================
  app.get("/api/subnucleos", async (req, res) => {
    try {
      const subnucleos = await storage.getSubnucleos();
      res.json(subnucleos);
    } catch (error) {
      console.error("Erro ao buscar subnúcleos:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/disciplinas", async (req, res) => {
    try {
      const disciplinas = await storage.getDisciplinas();
      res.json(disciplinas);
    } catch (error) {
      console.error("Erro ao buscar disciplinas:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // ==================== STUDENT ROUTES ====================
  app.get("/api/student/profile", isAuthenticated, async (req, res) => {
    try {
      if (req.session.userRole !== "STUDENT") {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const student = await storage.getStudentById(req.session.userId as string);
      if (!student) {
        return res.status(404).json({ message: "Aluno não encontrado" });
      }

      const { password, ...profileData } = student;
      res.json(profileData);
    } catch (error) {
      console.error("Erro ao buscar perfil:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/student/profile", isAuthenticated, async (req, res) => {
    try {
      if (req.session.userRole !== "STUDENT") {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const studentId = req.session.userId as string;
      const { name, phone, congregacao, currentPassword, newPassword } = req.body;

      const updateData: any = {};
      if (name) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone;
      if (congregacao !== undefined) updateData.congregacao = congregacao;

      if (newPassword && currentPassword) {
        const student = await storage.getStudentById(studentId);
        if (!student) {
          return res.status(404).json({ message: "Aluno não encontrado" });
        }

        const valid = await bcrypt.compare(currentPassword, student.password);
        if (!valid) {
          return res.status(400).json({ message: "Senha atual incorreta" });
        }

        updateData.password = newPassword;
      }

      const updated = await storage.updateStudent(studentId, updateData);
      if (!updated) {
        return res.status(404).json({ message: "Aluno não encontrado" });
      }

      req.session.userName = updated.name;

      const { password, ...profileData } = updated;
      res.json(profileData);
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/student/pedidos", isAuthenticated, async (req, res) => {
    try {
      if (req.session.userRole !== "STUDENT") {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const pedidos = await storage.getPedidosByStudent(req.session.userId as string);
      res.json(pedidos);
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/student/pedidos/:id", isAuthenticated, async (req, res) => {
    try {
      if (req.session.userRole !== "STUDENT") {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const pedido = await storage.getPedidoById(parseInt(req.params.id));
      if (!pedido || pedido.studentId !== req.session.userId) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }

      const { student, ...pedidoData } = pedido;
      res.json(pedidoData);
    } catch (error) {
      console.error("Erro ao buscar pedido:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/student/pedidos", isAuthenticated, async (req, res) => {
    try {
      if (req.session.userRole !== "STUDENT") {
        return res.status(403).json({ message: "Acesso negado" });
      }

      const { disciplinaId } = req.body;

      const disciplina = await storage.getDisciplinaById(disciplinaId);
      if (!disciplina) {
        return res.status(400).json({ message: "Disciplina não encontrada" });
      }

      const pedido = await storage.createPedido({
        studentId: req.session.userId as string,
        disciplinaId,
        valor: disciplina.valor,
        status: "PENDENTE",
      });

      res.status(201).json(pedido);
    } catch (error) {
      console.error("Erro ao criar pedido:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // ==================== ADMIN ROUTES ====================
  app.get("/api/admin/stats", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Students
  app.get("/api/admin/students", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students.map(({ password, ...s }) => s));
    } catch (error) {
      console.error("Erro ao buscar alunos:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/admin/students/recent", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const students = await storage.getRecentStudents(5);
      res.json(students.map(({ password, ...s }) => s));
    } catch (error) {
      console.error("Erro ao buscar alunos recentes:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/admin/students", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { student, generatedPassword } = await storage.createStudent(req.body);
      console.log(`Aluno criado: ${student.email}, senha: ${generatedPassword}`);

      const { password, ...studentData } = student;
      res.status(201).json(studentData);
    } catch (error) {
      console.error("Erro ao criar aluno:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/students/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateStudent(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: "Aluno não encontrado" });
      }

      const { password, ...studentData } = updated;
      res.json(studentData);
    } catch (error) {
      console.error("Erro ao atualizar aluno:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.delete("/api/admin/students/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteStudent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Aluno não encontrado" });
      }
      res.json({ message: "Aluno removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover aluno:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Disciplinas (Admin)
  app.post("/api/admin/disciplinas", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const data = insertDisciplinaSchema.parse(req.body);
      const disciplina = await storage.createDisciplina(data);
      res.status(201).json(disciplina);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Erro ao criar disciplina:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/disciplinas/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateDisciplina(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Disciplina não encontrada" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Erro ao atualizar disciplina:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.delete("/api/admin/disciplinas/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteDisciplina(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Disciplina não encontrada" });
      }
      res.json({ message: "Disciplina removida com sucesso" });
    } catch (error) {
      console.error("Erro ao remover disciplina:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Pedidos (Admin)
  app.get("/api/admin/pedidos", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const pedidos = await storage.getPedidos();
      const sanitized = pedidos.map(p => {
        if (p.student) {
          const { password, ...studentData } = p.student;
          return { ...p, student: studentData };
        }
        return p;
      });
      res.json(sanitized);
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.get("/api/admin/pedidos/recent", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const pedidos = await storage.getRecentPedidos(5);
      const sanitized = pedidos.map(p => {
        if (p.student) {
          const { password, ...studentData } = p.student;
          return { ...p, student: studentData };
        }
        return p;
      });
      res.json(sanitized);
    } catch (error) {
      console.error("Erro ao buscar pedidos recentes:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/pedidos/:id/status", isAuthenticated, isAdminOrMonitor, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["PENDENTE", "PAGO", "CANCELADO"].includes(status)) {
        return res.status(400).json({ message: "Status inválido" });
      }

      const updated = await storage.updatePedidoStatus(parseInt(req.params.id), status);
      if (!updated) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Erro ao atualizar status do pedido:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Subnucleos (Admin)
  app.post("/api/admin/subnucleos", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const data = insertSubnucleoSchema.parse(req.body);
      const subnucleo = await storage.createSubnucleo(data);
      res.status(201).json(subnucleo);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).message });
      }
      console.error("Erro ao criar subnúcleo:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/subnucleos/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateSubnucleo(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Subnúcleo não encontrado" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Erro ao atualizar subnúcleo:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.delete("/api/admin/subnucleos/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteSubnucleo(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Subnúcleo não encontrado" });
      }
      res.json({ message: "Subnúcleo removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover subnúcleo:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Monitores (Admin)
  app.get("/api/admin/monitores", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const monitores = await storage.getMonitores();
      res.json(monitores.map(({ password, ...m }) => m));
    } catch (error) {
      console.error("Erro ao buscar monitores:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/admin/monitores", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const monitor = await storage.createMonitor(req.body);
      const { password, ...monitorData } = monitor;
      res.status(201).json(monitorData);
    } catch (error) {
      console.error("Erro ao criar monitor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/monitores/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateMonitor(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Monitor não encontrado" });
      }
      const { password, ...monitorData } = updated;
      res.json(monitorData);
    } catch (error) {
      console.error("Erro ao atualizar monitor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.delete("/api/admin/monitores/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteMonitor(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Monitor não encontrado" });
      }
      res.json({ message: "Monitor removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover monitor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Diretoria (Admin)
  app.get("/api/admin/diretoria", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const diretoria = await storage.getDiretoria();
      res.json(diretoria.map(({ password, ...d }) => d));
    } catch (error) {
      console.error("Erro ao buscar diretoria:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.post("/api/admin/diretoria", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const diretor = await storage.createDiretoria(req.body);
      const { password, ...directorData } = diretor;
      res.status(201).json(directorData);
    } catch (error) {
      console.error("Erro ao criar diretor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.patch("/api/admin/diretoria/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const updated = await storage.updateDiretoria(parseInt(req.params.id), req.body);
      if (!updated) {
        return res.status(404).json({ message: "Diretor não encontrado" });
      }
      const { password, ...directorData } = updated;
      res.json(directorData);
    } catch (error) {
      console.error("Erro ao atualizar diretor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  app.delete("/api/admin/diretoria/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteDiretoria(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Diretor não encontrado" });
      }
      res.json({ message: "Diretor removido com sucesso" });
    } catch (error) {
      console.error("Erro ao remover diretor:", error);
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });
}
