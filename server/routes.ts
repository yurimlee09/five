import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertResumeSchema, updateUserSchema } from "@shared/schema";
import { randomBytes } from "crypto";
import cookieParser from "cookie-parser";

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(cookieParser());

  // Middleware to check authentication
  const requireAuth = async (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const session = await storage.getSession(token);
    if (!session) {
      return res.status(401).json({ error: "Invalid session" });
    }

    const user = await storage.getUser(session.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    req.session = session;
    next();
  };

  // User signup
  app.post("/api/signup", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      const user = await storage.createUser(userData);
      
      // Create session
      const token = randomBytes(32).toString("hex");
      await storage.createSession(user.id, token);
      
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });

      res.json({ user });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Get current user
  app.get("/api/me", requireAuth, async (req: any, res) => {
    res.json({ user: req.user });
  });

  // Update user profile
  app.post("/api/profile", requireAuth, async (req: any, res) => {
    try {
      const updates = updateUserSchema.parse(req.body);
      const updatedUser = await storage.updateUser(req.user.id, updates);
      res.json({ user: updatedUser });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Logout
  app.post("/api/logout", requireAuth, async (req: any, res) => {
    await storage.deleteSession(req.session.token);
    res.clearCookie("token");
    res.json({ success: true });
  });

  // Natural language parsing
  app.post("/api/parse", requireAuth, async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }

      const parsed = parseNaturalLanguage(text);
      res.json(parsed);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get user's resume
  app.get("/api/resume", requireAuth, async (req: any, res) => {
    try {
      const resume = await storage.getResumeByUserId(req.user.id);
      res.json({ resume });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create or update resume
  app.post("/api/resume", requireAuth, async (req: any, res) => {
    try {
      const resumeData = insertResumeSchema.parse(req.body);
      
      const existingResume = await storage.getResumeByUserId(req.user.id);
      let resume;
      
      if (existingResume) {
        resume = await storage.updateResume(existingResume.id, resumeData);
      } else {
        resume = await storage.createResume(req.user.id, resumeData);
      }
      
      res.json({ resume });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function parseNaturalLanguage(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  
  const result = {
    name: "",
    title: "",
    location: "",
    phone: "",
    email: "",
    summary: ""
  };

  // Extract name - look for Korean name patterns
  const nameByLabel = clean.match(/이름\s*[:：]\s*([가-힣]{2,4}|[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*)/);
  if (nameByLabel) {
    result.name = nameByLabel[1];
  }

  // Extract phone number
  const phoneMatch = clean.match(/01[016789][-\s]?\d{3,4}[-\s]?\d{4}/);
  if (phoneMatch) {
    result.phone = phoneMatch[0];
  }

  // Extract email
  const emailMatch = clean.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  if (emailMatch) {
    result.email = emailMatch[0];
  }

  // Extract job title
  const titles = [
    "개발자", "데이터 분석가", "데이터 사이언티스트", "프론트엔드", "백엔드", 
    "풀스택", "PM", "디자이너", "마케터", "교사", "요리사", "간호사", "영업"
  ];
  result.title = titles.find(title => clean.includes(title)) || "";

  // Extract location
  const locations = [
    "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", 
    "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"
  ];
  result.location = locations.find(location => clean.includes(location)) || "";

  // Extract summary (first sentence)
  const summaryMatch = clean.split(/[。.?!?]/)[0];
  if (summaryMatch) {
    result.summary = summaryMatch.trim();
  }

  return result;
}
