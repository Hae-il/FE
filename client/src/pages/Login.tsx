import LoginForm from "@/components/LoginForm";
import { useLocation } from "wouter";

export default function Login() {
  const [, setLocation] = useLocation();

  const handleLogin = (username: string, password: string) => {
    // TODO: remove mock functionality - implement real authentication
    console.log('Login attempt:', username, password);
    
    // For now, just navigate to dashboard
    setLocation("/dashboard");
  };

  return <LoginForm onLogin={handleLogin} />;
}
