import { apiFetch } from "@/lib/api";
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';

export default function CreateSubjectDialog({ open, onOpenChange, onSubjectCreated }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please fill in subject name and code.' });
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await apiFetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: crypto.randomUUID(), name, code, description, createdBy: user?.id }),
      });
      if (response.ok) {
        toast({ title: 'Subject Created!', description: 'The new subject has been added successfully.' });
        setName(''); setCode(''); setDescription('');
        onOpenChange(false);
        onSubjectCreated();
      } else {
        throw new Error('Failed to create subject');
      }
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-display">Create New Subject</DialogTitle>
          <DialogDescription>Add a new subject for students to access.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2"><Label htmlFor="name">Subject Name *</Label><Input id="name" placeholder="e.g., Machine Learning" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="code">Subject Code *</Label><Input id="code" placeholder="e.g., ML101" value={code} onChange={(e) => setCode(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" placeholder="Brief description..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} /></div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2"><Plus className="w-4 h-4" />{isSubmitting ? 'Creating...' : 'Create Subject'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

