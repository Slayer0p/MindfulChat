import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Heart, Shield } from "lucide-react";

const Register = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        agreeToTerms: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords don't match");
            return;
        }
        if (!formData.agreeToTerms) {
            alert("Please agree to the terms and conditions");
            return;
        }
        try {
            const response = await fetch("http://localhost:8000/auth/users/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                }),
            });
            if (!response.ok) throw new Error("Registration failed");
            navigate("/login");
        } catch {
            alert("Registration failed. Please try again.");
        }
    };

    const updateFormData = (field: string, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8 animate-fade-in">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                        <Heart className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground mb-2">
                        Join Our Community
                    </h1>
                    <p className="text-muted-foreground">
                        Start your journey to better mental wellness
                    </p>
                </div>

                <Card className="backdrop-blur-sm bg-card/90 border-border/50 shadow-xl animate-scale-in">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl text-center">
                            Create Account
                        </CardTitle>
                        <CardDescription className="text-center">
                            Fill in your details to get started
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-4">
                            {/* Username Field */}
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <Input
                                    id="username"
                                    placeholder="Enter your username"
                                    value={formData.username}
                                    onChange={(e) =>
                                        updateFormData("username", e.target.value)
                                    }
                                    required
                                    className="transition-all duration-200 focus:scale-[1.02]"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={formData.email}
                                    onChange={(e) => updateFormData("email", e.target.value)}
                                    required
                                    className="transition-all duration-200 focus:scale-[1.02]"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Create a strong password"
                                        value={formData.password}
                                        onChange={(e) => updateFormData("password", e.target.value)}
                                        required
                                        className="pr-10 transition-all duration-200 focus:scale-[1.02]"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm your password"
                                        value={formData.confirmPassword}
                                        onChange={(e) =>
                                            updateFormData("confirmPassword", e.target.value)
                                        }
                                        required
                                        className="pr-10 transition-all duration-200 focus:scale-[1.02]"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                                        ) : (
                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2 pt-2">
                                <Checkbox
                                    id="terms"
                                    checked={formData.agreeToTerms}
                                    onCheckedChange={(checked) =>
                                        updateFormData("agreeToTerms", checked as boolean)
                                    }
                                />
                                <Label
                                    htmlFor="terms"
                                    className="text-sm text-muted-foreground cursor-pointer"
                                >
                                    I agree to the{" "}
                                    <Link
                                        to="/terms"
                                        className="text-primary hover:text-primary/80 transition-colors"
                                    >
                                        Terms of Service
                                    </Link>{" "}
                                    and{" "}
                                    <Link
                                        to="/privacy"
                                        className="text-primary hover:text-primary/80 transition-colors"
                                    >
                                        Privacy Policy
                                    </Link>
                                </Label>
                            </div>

                            <div className="flex items-center space-x-2 p-3 bg-muted/30 rounded-lg">
                                <Shield className="w-4 h-4 text-primary" />
                                <p className="text-xs text-muted-foreground">
                                    Your privacy is protected. We'll never share your personal
                                    information.
                                </p>
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col space-y-4">
                            <Button
                                type="submit"
                                className="w-full transition-all duration-200 hover:scale-[1.02]"
                                size="lg"
                            >
                                Create Account
                            </Button>
                            <div className="text-center text-sm text-muted-foreground">
                                Already have an account?{" "}
                                <Link
                                    to="/login"
                                    className="text-primary hover:text-primary/80 transition-colors font-medium"
                                >
                                    Sign in
                                </Link>
                            </div>
                        </CardFooter>
                    </form>
                </Card>

                <div className="text-center mt-8 text-sm text-muted-foreground animate-fade-in">
                    <p>Take the first step towards better mental health today.</p>
                </div>
            </div>
        </div>
    );
};

export default Register;
