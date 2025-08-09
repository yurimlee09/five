import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertResumeSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { parseNaturalLanguage } from "@/lib/parser";
import { 
  FileText, 
  Wand2, 
  Download, 
  Edit, 
  Eye, 
  RefreshCw, 
  Maximize2,
  MapPin,
  Phone,
  Mail,
  UserCircle,
  Code,
  Briefcase
} from "lucide-react";

interface ResumeData {
  name: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  summary: string;
}

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [freeText, setFreeText] = useState("");
  const [syncProfile, setSyncProfile] = useState(false);
  const [isParsingLoading, setIsParsingLoading] = useState(false);
  const [isSaveLoading, setIsSaveLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertResumeSchema),
    defaultValues: {
      name: "",
      title: "",
      location: "",
      phone: "",
      email: "",
      summary: "",
    },
  });

  const resumeData = form.watch();

  // Pre-populate with user data
  useEffect(() => {
    if (user) {
      form.setValue("name", user.name);
      form.setValue("phone", user.phone);
      form.setValue("email", user.email);
      form.setValue("location", user.address);
    }
  }, [user, form]);

  const handleApplyParsed = async () => {
    if (!freeText.trim()) {
      toast({
        title: "오류",
        description: "자연어 텍스트를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsParsingLoading(true);
    try {
      const parsed = await parseNaturalLanguage(freeText);
      
      // Apply parsed data, keeping existing user data if available
      if (parsed.name && !form.getValues("name")) form.setValue("name", parsed.name);
      if (parsed.title) form.setValue("title", parsed.title);
      if (parsed.location && !form.getValues("location")) form.setValue("location", parsed.location);
      if (parsed.phone && !form.getValues("phone")) form.setValue("phone", parsed.phone);
      if (parsed.email && !form.getValues("email")) form.setValue("email", parsed.email);
      if (parsed.summary) form.setValue("summary", parsed.summary);

      toast({
        title: "자동 생성 완료",
        description: "텍스트에서 이력서 정보를 추출했습니다.",
      });
    } catch (error: any) {
      toast({
        title: "자동 생성 실패",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsParsingLoading(false);
    }
  };

  const handleSavePdf = async () => {
    setIsSaveLoading(true);
    try {
      // Save resume data
      await apiRequest("POST", "/api/resume", resumeData);

      // Sync profile if requested
      if (syncProfile) {
        await apiRequest("POST", "/api/profile", {
          name: resumeData.name,
          phone: resumeData.phone,
          email: resumeData.email,
          address: resumeData.location,
        });
      }

      toast({
        title: "저장 완료",
        description: "PDF 저장을 위해 인쇄 대화상자를 엽니다.",
      });

      setTimeout(() => {
        window.print();
      }, 500);
    } catch (error: any) {
      toast({
        title: "저장 실패",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSaveLoading(false);
    }
  };

  const extractSkills = (summary: string): string[] => {
    const skillKeywords = ["React", "TypeScript", "JavaScript", "Python", "Java", "Node.js", "Vue", "Angular"];
    return skillKeywords.filter(skill => summary.includes(skill));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="xl:col-span-2 space-y-6">
          {/* Natural Language Input */}
          <Card className="shadow-lg border-slate-200">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">자연어 입력</CardTitle>
                  <p className="text-sm text-slate-500">경력, 기술, 경험, 목표 등을 자유롭게 작성해주세요. 구조화된 자기소개서로 자동 변환됩니다.</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                rows={8}
                className="resize-none border-slate-300 focus:border-purple-500 focus:ring-purple-500"
                placeholder="예시: 5년 경력의 백엔드 개발자입니다. Java와 Spring 프레임워크에 능숙하며 대용량 데이터 처리 경험이 있습니다. 이전 회사에서 서버 성능을 40% 개선한 프로젝트를 담당했습니다. MSA 구조 설계와 클라우드 배포에 관심이 많습니다. 새로운 기술을 배우는 것을 좋아하며 팀과의 협업을 중시합니다. 서울 거주, 연락처 010-1234-5678, 이메일 dev@example.com"
              />

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleApplyParsed}
                  disabled={isParsingLoading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 focus:ring-purple-500"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  {isParsingLoading ? "생성 중..." : "자동 생성 내용 적용"}
                </Button>

                <Button
                  onClick={handleSavePdf}
                  disabled={isSaveLoading}
                  className="bg-green-600 hover:bg-green-700 focus:ring-green-500"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isSaveLoading ? "저장 중..." : "PDF 저장"}
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="syncProfile"
                  checked={syncProfile}
                  onCheckedChange={(checked) => setSyncProfile(checked === true)}
                />
                <label htmlFor="syncProfile" className="text-sm text-slate-700">
                  이력서 정보를 내 프로필에도 반영
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Manual Edit Form */}
          <Card className="shadow-lg border-slate-200">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Edit className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-slate-900">세부 편집</CardTitle>
                  <p className="text-sm text-slate-500">각 항목을 직접 수정하거나 추가할 수 있습니다.</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">이름</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="홍길동"
                            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">직무/포지션</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="프론트엔드 개발자"
                            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">거주지</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="서울시 강남구"
                            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">연락처</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="010-1234-5678"
                            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="text-sm font-medium text-slate-700">이메일</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="hong@example.com"
                            className="border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="summary"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="text-sm font-medium text-slate-700">자기소개서</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={8}
                            placeholder="자기소개서를 작성하세요. 지원 동기, 주요 경력, 보유 기술, 목표 등을 포함해 주세요..."
                            className="resize-none border-slate-300 focus:border-blue-500 focus:ring-blue-500 font-mono text-sm"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="xl:col-span-1">
          <Card className="shadow-lg border-slate-200 sticky top-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-green-600" />
                  <CardTitle className="text-lg font-semibold text-slate-900">미리보기</CardTitle>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" className="p-2 text-slate-500 hover:text-slate-700">
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="p-2 text-slate-500 hover:text-slate-700">
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="bg-white min-h-[600px] border border-slate-200 rounded-lg p-6 text-sm">
                {/* Resume Header */}
                <div className="border-b border-slate-200 pb-6 mb-6">
                  <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    {resumeData.name || "이름을 입력하세요"}
                  </h1>
                  <div className="text-lg text-blue-600 font-medium mb-3">
                    {resumeData.title || "직무/포지션을 입력하세요"}
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                    {resumeData.location && (
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{resumeData.location}</span>
                      </div>
                    )}
                    {resumeData.phone && (
                      <div className="flex items-center space-x-1">
                        <Phone className="w-4 h-4" />
                        <span>{resumeData.phone}</span>
                      </div>
                    )}
                    {resumeData.email && (
                      <div className="flex items-center space-x-1">
                        <Mail className="w-4 h-4" />
                        <span>{resumeData.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cover Letter Section */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                    <UserCircle className="w-5 h-5 mr-2 text-blue-600" />
                    자기소개서
                  </h2>
                  <div className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200">
                    {resumeData.summary ? (
                      <div className="whitespace-pre-line text-sm">
                        {resumeData.summary}
                      </div>
                    ) : (
                      <div className="text-slate-500 italic">
                        자연어 입력을 통해 자기소개서를 자동 생성하거나 직접 입력하세요.
                        <br />
                        예시: "5년 경력의 프론트엔드 개발자입니다. React와 TypeScript에 능숙하며..."
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills Preview */}
                {resumeData.summary && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                      <Code className="w-5 h-5 mr-2 text-blue-600" />
                      핵심 기술
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {extractSkills(resumeData.summary).map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience Preview */}
                {resumeData.summary && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center">
                      <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                      주요 경험
                    </h2>
                    <div className="space-y-3">
                      <div className="pl-4 border-l-2 border-blue-200">
                        <div className="font-medium text-slate-800">주요 성과</div>
                        <div className="text-sm text-slate-600">
                          {resumeData.summary.length > 50 
                            ? resumeData.summary.substring(0, 50) + "..." 
                            : resumeData.summary}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="mt-8 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
                  이력서 생성일: {new Date().toLocaleDateString('ko-KR')}
                </div>
              </div>

              <div className="mt-4 text-xs text-slate-500 text-center">
                실시간으로 업데이트되는 미리보기
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
