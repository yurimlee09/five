import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileText, User, Phone, Mail, MapPin, Check, Trash2, Info } from "lucide-react";

interface SignupProps {
  onSignupSuccess: () => void;
}

export default function Signup({ onSignupSuccess }: SignupProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/signup", data);
      toast({
        title: "회원가입 완료",
        description: "이력서 작성을 시작하세요!",
      });
      onSignupSuccess();
    } catch (error: any) {
      toast({
        title: "회원가입 실패",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearStorage = () => {
    if (confirm("정말로 모든 데이터를 초기화하시겠습니까?")) {
      toast({
        title: "알림",
        description: "데모에서는 수동으로 삭제해주세요.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-lg border-slate-200">
          <CardHeader className="text-center pb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4 mx-auto">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-semibold text-slate-900">회원가입</CardTitle>
            <CardDescription className="text-slate-500 mt-2">
              기본 정보를 입력하시면 이력서 작성 시 자동으로 채워집니다
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">이름</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              placeholder="예: 김철수" 
                              className="pr-10 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                              {...field} 
                            />
                            <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                          </div>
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
                        <FormLabel className="text-sm font-medium text-slate-700">전화번호</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              placeholder="010-1234-5678" 
                              className="pr-10 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                              {...field} 
                            />
                            <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">이메일</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type="email"
                            placeholder="you@example.com" 
                            className="pr-10 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field} 
                          />
                          <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">주소</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="서울시 강남구 테헤란로 123" 
                            className="pr-10 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                            {...field} 
                          />
                          <MapPin className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {isLoading ? "가입 중..." : "회원가입하기"}
                  </Button>
                  
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleClearStorage}
                    className="border-slate-300 text-slate-700 hover:bg-slate-100"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    DB 초기화
                  </Button>
                </div>

                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div className="text-sm text-slate-600">
                      <p><strong>데모 안내:</strong> 쿠키 세션 + 메모리 DB를 사용하는 데모 버전입니다.</p>
                      <p className="mt-1">입력한 정보는 이력서 작성 시 자동으로 채워지며, 언제든 수정 가능합니다.</p>
                    </div>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
