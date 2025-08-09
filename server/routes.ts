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

  // Create structured cover letter from the text
  result.summary = createCoverLetter(clean, result.title);

  return result;
}

function createCoverLetter(text: string, jobTitle: string): string {
  const sentences = text.split(/[。.!?！？]/);
  
  let coverLetter = "";
  
  // Opening statement
  if (jobTitle) {
    coverLetter += `저는 ${jobTitle} 포지션에 지원하는 지원자입니다.\n\n`;
  } else {
    coverLetter += "안녕하십니까. 귀하의 조직에 지원하게 된 지원자입니다.\n\n";
  }
  
  // Experience and skills section
  const experienceKeywords = ["경력", "경험", "년", "개월", "프로젝트", "개발", "담당", "참여"];
  const skillKeywords = ["기술", "언어", "도구", "프레임워크", "라이브러리"];
  
  const experienceSentences = sentences.filter(s => 
    experienceKeywords.some(keyword => s.includes(keyword))
  );
  
  if (experienceSentences.length > 0) {
    coverLetter += "【 주요 경력 및 경험 】\n";
    experienceSentences.forEach(sentence => {
      if (sentence.trim()) {
        coverLetter += `• ${sentence.trim()}\n`;
      }
    });
    coverLetter += "\n";
  }
  
  // Skills and competencies
  const skillSentences = sentences.filter(s => 
    skillKeywords.some(keyword => s.includes(keyword)) ||
    s.includes("React") || s.includes("JavaScript") || s.includes("Python") ||
    s.includes("Java") || s.includes("TypeScript") || s.includes("Vue") ||
    s.includes("Angular") || s.includes("Node.js")
  );
  
  if (skillSentences.length > 0) {
    coverLetter += "【 보유 기술 및 역량 】\n";
    skillSentences.forEach(sentence => {
      if (sentence.trim()) {
        coverLetter += `• ${sentence.trim()}\n`;
      }
    });
    coverLetter += "\n";
  }
  
  // Goals and motivation
  const motivationKeywords = ["목표", "꿈", "희망", "관심", "열정", "성장"];
  const motivationSentences = sentences.filter(s => 
    motivationKeywords.some(keyword => s.includes(keyword))
  );
  
  if (motivationSentences.length > 0) {
    coverLetter += "【 지원 동기 및 목표 】\n";
    motivationSentences.forEach(sentence => {
      if (sentence.trim()) {
        coverLetter += `• ${sentence.trim()}\n`;
      }
    });
    coverLetter += "\n";
  }
  
  // Closing statement
  coverLetter += "위와 같은 경험과 역량을 바탕으로 귀하의 조직에 기여하고 함께 성장하고 싶습니다. 면접 기회를 주신다면 더 자세한 이야기를 나누고 싶습니다.\n\n감사합니다.";
  
  // If no structured content was found, use the original text with formatting
  if (!experienceSentences.length && !skillSentences.length && !motivationSentences.length) {
    const mainContent = sentences.filter(s => s.trim().length > 10).slice(0, 3);
    if (mainContent.length > 0) {
      coverLetter = coverLetter.split('\n\n')[0] + "\n\n";
      coverLetter += "【 자기소개 】\n";
      mainContent.forEach(sentence => {
        if (sentence.trim()) {
          coverLetter += `${sentence.trim()}.\n`;
        }
      });
      coverLetter += "\n귀하의 조직에서 저의 능력을 발휘하며 함께 성장하고 싶습니다.\n\n감사합니다.";
    }
  }
  
  return coverLetter;
}
