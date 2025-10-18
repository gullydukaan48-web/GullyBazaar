
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardFooter,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { GullyBazaarLogo } from '@/components/ui/gullybazaar-logo';
import { useAuth, UserType } from '@/context/auth-context';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, User as UserIcon, Building, Bike, Phone } from 'lucide-react';
import type { RecaptchaVerifier, ConfirmationResult } from 'firebase/auth';
import { getAuth, RecaptchaVerifier as FirebaseRecaptchaVerifier } from 'firebase/auth';

type Role = 'customer' | 'dukaan' | 'delivery' | 'admin' | null;
type AuthMode = 'email' | 'phone' | null;

function RoleSelector({ onSelectRole }: { onSelectRole: (role: Exclude<Role, null>) => void }) {
  return (
    <div className="text-center">
        <CardTitle className="text-2xl mb-2">Welcome Back!</CardTitle>
        <CardDescription className="mb-6">Please select your role to continue.</CardDescription>
        <div className="grid gap-4">
             <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('customer')}>
                <UserIcon className="mr-4" />
                <div className='grid'>
                    <span className='font-semibold'>Customer</span>
                    <span className='font-normal text-muted-foreground text-xs'>Shop from your local stores.</span>
                </div>
            </Button>
            <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('dukaan')}>
                <Building className="mr-4" />
                <div className='grid'>
                    <span className='font-semibold'>Dukaan Partner</span>
                    <span className='font-normal text-muted-foreground text-xs'>Manage your store dashboard.</span>
                </div>
            </Button>
             <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('delivery')}>
                <Bike className="mr-4" />
                 <div className='grid'>
                    <span className='font-semibold'>Delivery Partner</span>
                    <span className='font-normal text-muted-foreground text-xs'>View and manage your deliveries.</span>
                </div>
            </Button>
        </div>
    </div>
  );
}

function EmailLoginForm({ userType, onBack }: { userType: UserType, onBack: () => void }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await login(email, password);
      
      if (user.type !== userType) {
        throw new Error(`You are logged in, but not as a ${userType}. Please check the account type.`);
      }

      toast({ title: "Login Successful", description: `Welcome back, ${user.name}!` });
      
      if (redirectUrl) {
          router.push(redirectUrl);
          return;
      }
      
      switch(user.type) {
        case 'dukaan':
          router.push('/dashboard');
          break;
        case 'admin':
          router.push('/admin/dashboard');
          break;
        case 'delivery':
          router.push('/delivery');
          break;
        case 'customer':
        default:
          router.push('/');
          break;
      }
    } catch (error) {
      if (error instanceof Error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
        setIsLoading(false);
    }
  };

  const getPlaceholderEmail = () => {
    switch(userType) {
        case 'admin': return 'admin@gullybazaar.com';
        case 'dukaan': return 'partner@example.com';
        case 'delivery': return 'delivery@example.com';
        case 'customer': return 'customer@example.com';
    }
  }
  
  const getRegistrationLink = () => {
    switch(userType) {
        case 'dukaan': return '/register/partner';
        case 'delivery': return '/register/delivery';
        case 'customer': return '/register/customer';
        case 'admin':
        default: return null;
    }
  }
  
  const registrationLink = getRegistrationLink();

  return (
    <div>
        <button onClick={onBack} className='text-sm text-muted-foreground hover:text-primary mb-4'>&larr; Back to role selection</button>
        <CardHeader className='p-0'>
            <CardTitle className="text-2xl capitalize">{userType === 'dukaan' ? 'Dukaan Partner' : userType} Login</CardTitle>
            <CardDescription className='pt-1'>
            Please enter your credentials to continue.
            </CardDescription>
      </CardHeader>
      <CardContent className='p-0 pt-6'>
        <form onSubmit={handleLogin}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor={`${userType}-email`}>Email</Label>
              <Input
                id={`${userType}-email`}
                type="email"
                placeholder={getPlaceholderEmail()}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2 relative">
              <div className="flex items-center">
                <Label htmlFor={`${userType}-password`}>Password</Label>
                <Link
                  href="#"
                  className="ml-auto inline-block text-sm underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <Input
                id={`${userType}-password`}
                type={showPassword ? 'text' : 'password'}
                value={password}
                placeholder='••••••••'
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
              <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-8 h-7 w-7 text-muted-foreground"
                  onClick={() => setShowPassword(prev => !prev)}
                  disabled={isLoading}
              >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </div>
        </form>
         {registrationLink && (
            <div className="mt-4 text-center text-sm">
                Don&apos;t have an account?{' '}
                <Link href={registrationLink} className="underline font-semibold text-primary">
                Register now
                </Link>
            </div>
        )}
      </CardContent>
    </div>
  );
}

function PhoneLoginForm({ userType, onBack }: { userType: UserType, onBack: () => void }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recaptcha, setRecaptcha] = useState<RecaptchaVerifier | null>(null);

  const { signInWithPhone, verifyOtp, auth } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  useEffect(() => {
    if (auth && !recaptcha) {
      const verifier = new FirebaseRecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          console.log('reCAPTCHA verified');
        },
        'expired-callback': () => {
          console.log('reCAPTCHA expired, please try again.');
          toast({ title: 'reCAPTCHA Expired', description: 'Please try sending the OTP again.', variant: 'destructive' });
        }
      });
      setRecaptcha(verifier);
    }

    // Cleanup function
    return () => {
      recaptcha?.clear();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth]);
  
  const handleSendOtp = async () => {
    if (!recaptcha) {
      toast({ title: 'reCAPTCHA not ready.', description: 'Please wait a moment and try again.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const result = await signInWithPhone(`+91${phone}`, recaptcha);
      setConfirmationResult(result);
      toast({ title: 'OTP Sent', description: 'Please check your phone for the verification code.' });
    } catch (error: any) {
      toast({ title: 'Failed to send OTP', description: error.message, variant: 'destructive' });
      console.error(error);
      recaptcha.render().then((widgetId) => {
        if (typeof widgetId === 'number') {
            grecaptcha.reset(widgetId);
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult) return;
    setIsLoading(true);
    try {
      const user = await verifyOtp(confirmationResult, otp, userType);
      
      if (user.type !== userType) {
        throw new Error(`You are logged in, but not as a ${userType}. Please check the account type.`);
      }

      toast({ title: "Login Successful", description: `Welcome back, ${user.name}!` });

      if (redirectUrl) {
          router.push(redirectUrl);
          return;
      }

      switch(user.type) {
        case 'dukaan': router.push('/dashboard'); break;
        case 'admin': router.push('/admin/dashboard'); break;
        case 'delivery': router.push('/delivery'); break;
        case 'customer': default: router.push('/'); break;
      }
    } catch (error: any) {
      toast({ title: 'Login Failed', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
       <button onClick={onBack} className='text-sm text-muted-foreground hover:text-primary mb-4'>&larr; Back to role selection</button>
      <CardHeader className='p-0'>
        <CardTitle className="text-2xl capitalize">{userType === 'dukaan' ? 'Dukaan Partner' : userType} Login with Phone</CardTitle>
        <CardDescription className='pt-1'>Enter your phone number to receive an OTP.</CardDescription>
      </CardHeader>
      <CardContent className='p-0 pt-6'>
        <div className="grid gap-4">
          {!confirmationResult ? (
            <>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-muted text-sm">+91</span>
                  <Input id="phone" type="tel" placeholder="10-digit mobile number" value={phone} onChange={e => setPhone(e.target.value)} required disabled={isLoading} className="rounded-l-none" />
                </div>
              </div>
              <Button onClick={handleSendOtp} disabled={isLoading || phone.length !== 10 || !recaptcha}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Send OTP'}
              </Button>
            </>
          ) : (
            <>
              <div className="grid gap-2">
                <Label htmlFor="otp">OTP</Label>
                <Input id="otp" type="text" placeholder="6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} required disabled={isLoading} />
              </div>
              <Button onClick={handleVerifyOtp} disabled={isLoading || otp.length !== 6}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Verify OTP & Login'}
              </Button>
              <Button variant="link" onClick={() => setConfirmationResult(null)}>Change phone number</Button>
            </>
          )}
        </div>
      </CardContent>
    </div>
  );
}

function AuthMethodSelector({ userType, onSelectAuthMethod, onBack }: { userType: UserType, onSelectAuthMethod: (method: AuthMode) => void, onBack: () => void }) {
    return (
      <div>
        <button onClick={onBack} className='text-sm text-muted-foreground hover:text-primary mb-4'>&larr; Back to role selection</button>
        <CardHeader className='p-0 text-center'>
            <CardTitle className="text-2xl capitalize">Sign in as a {userType === 'dukaan' ? 'Dukaan Partner' : userType}</CardTitle>
            <CardDescription className='pt-1'>Choose how you want to sign in.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 pt-6 grid gap-4">
            <Button variant="outline" size="lg" className="h-14" onClick={() => onSelectAuthMethod('email')}>
                <UserIcon className="mr-4" />
                Sign in with Email
            </Button>
            <Button variant="outline" size="lg" className="h-14" onClick={() => onSelectAuthMethod('phone')}>
                <Phone className="mr-4" />
                Sign in with Phone
            </Button>
        </CardContent>
      </div>
    );
}

export default function LoginPage() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') as Role;
  const [selectedRole, setSelectedRole] = useState<Role>(initialRole);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  
  useEffect(() => {
    // This effect runs on the client after hydration
    // It's a good place for things that need the `window` object
  }, []);

  const handleSelectRole = (role: Exclude<Role, null>) => {
      setSelectedRole(role);
  };
  
  const handleBackToRole = () => {
    setSelectedRole(null);
    setAuthMode(null);
  };
  
  const handleBackToAuthMethod = () => {
    setAuthMode(null);
  }

  const renderContent = () => {
      if (!selectedRole) {
          return <RoleSelector onSelectRole={handleSelectRole} />;
      }
      if (!authMode) {
          return <AuthMethodSelector userType={selectedRole as UserType} onSelectAuthMethod={setAuthMode} onBack={handleBackToRole} />;
      }
      if (authMode === 'email') {
          return <EmailLoginForm userType={selectedRole as UserType} onBack={handleBackToAuthMethod} />;
      }
      if (authMode === 'phone') {
          return <PhoneLoginForm userType={selectedRole as UserType} onBack={handleBackToAuthMethod} />;
      }
  }

  return (
     <div className="w-full min-h-screen flex items-center justify-center py-12 px-4">
      <div className="mx-auto grid w-full max-w-[400px] gap-6">
        <Link href="/" className="flex items-center justify-center mb-4">
            <GullyBazaarLogo className="h-28 w-auto" />
        </Link>
        {renderContent()}
        <div id="recaptcha-container" className="flex justify-center"></div>
      </div>
    </div>
  )
}
