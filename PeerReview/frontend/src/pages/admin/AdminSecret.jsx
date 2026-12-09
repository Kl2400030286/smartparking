import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, KeyRound } from 'lucide-react';

const SECRET_CODE = '12345';

export default function AdminSecret() {
  const [code, setCode] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code === SECRET_CODE) {
      sessionStorage.setItem('admin_secret_ok', 'true');
      navigate('/admin/login');
    } else {
      toast({ variant: 'destructive', title: 'Access Denied', description: 'Incorrect secret code.' });
      setCode('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, hsl(222, 47%, 11%) 0%, hsl(217, 32%, 18%) 100%)' }}>
      <Card className="w-full max-w-md shadow-strong">
        <CardHeader className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mx-auto mb-4" style={{ background: 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(217, 91%, 60%))' }}>
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-display">Super Admin Portal</CardTitle>
          <CardDescription>Enter the secret code to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="secret">Secret Code</Label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="secret"
                  type="password"
                  placeholder="Enter secret code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="pl-10"
                  autoFocus
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full">Verify Code</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
