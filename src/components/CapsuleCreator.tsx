
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface CapsuleCreatorProps {
  onBack: () => void;
}

export const CapsuleCreator: React.FC<CapsuleCreatorProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [unlockTime, setUnlockTime] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createdCapsule, setCreatedCapsule] = useState<{id: string, capsule_id: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create a time capsule.",
        variant: "destructive"
      });
      return;
    }

    if (!title.trim() || !message.trim() || !unlockDate || !unlockTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields including date and time.",
        variant: "destructive"
      });
      return;
    }

    // Combine date and time
    const unlockDateTime = new Date(`${unlockDate}T${unlockTime}`);
    const now = new Date();
    
    if (unlockDateTime <= now) {
      toast({
        title: "Invalid Date/Time",
        description: "Unlock date and time must be in the future.",
        variant: "destructive"
      });
      return;
    }

    setIsCreating(true);
    try {
      const tempCapsuleId = 'TEMP' + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const { data, error } = await supabase
        .from('time_capsules')
        .insert({
          user_id: user.id,
          title: title.trim(),
          message: message.trim(),
          unlock_date: unlockDateTime.toISOString(),
          capsule_id: tempCapsuleId,
        })
        .select()
        .single();

      if (error) throw error;

      setCreatedCapsule(data);
      toast({
        title: "Time Capsule Created! 🎉",
        description: `Your capsule will unlock on ${unlockDateTime.toLocaleDateString()} at ${unlockDateTime.toLocaleTimeString()}`,
      });

      setTitle('');
      setMessage('');
      setUnlockDate('');
      setUnlockTime('');
    } catch (error) {
      console.error('Error creating capsule:', error);
      toast({
        title: "Error",
        description: "Failed to create time capsule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Capsule ID copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard.",
        variant: "destructive"
      });
    }
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  if (createdCapsule) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="bg-gray-900/80 border-green-500/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-3xl text-center text-green-300 flex items-center justify-center">
              <span className="mr-3">🎉</span>
              Capsule Created Successfully!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="bg-green-900/30 p-6 rounded-lg border border-green-400/30">
              <h3 className="text-xl text-green-300 mb-4">Your Capsule ID</h3>
              <div className="flex items-center justify-center space-x-2">
                <code className="bg-gray-800 text-yellow-300 px-4 py-2 rounded text-xl font-mono">
                  {createdCapsule.capsule_id}
                </code>
                <Button
                  onClick={() => copyToClipboard(createdCapsule.capsule_id)}
                  variant="ghost"
                  size="sm"
                  className="text-green-300 hover:text-green-200 hover:bg-green-900/30"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-green-200 mt-4 text-sm">
                Save this ID! You'll need it to access your time capsule.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setCreatedCapsule(null)}
                className="border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
              >
                Create Another
              </button>
              <button
                onClick={onBack}
                className="border-2 border-purple-300 hover:border-cyan-300 text-purple-300 hover:text-cyan-300 hover:bg-purple-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
              >
                Back to Home
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-2 px-4 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </button>
      </div>

      <Card className="bg-gray-900/80 border-cyan-500/30 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-3xl text-center text-cyan-300 flex items-center justify-center">
            <span className="mr-3">✨</span>
            Create Your Time Capsule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Capsule Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your time capsule a name..."
                className="bg-gray-800/50 border-cyan-400/30 text-white placeholder-gray-400"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Your Message to the Future
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here... What do you want to remember? What hopes do you have?"
                className="bg-gray-800/50 border-cyan-400/30 text-white placeholder-gray-400 min-h-[150px]"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Unlock Date
                </label>
                <Input
                  type="date"
                  value={unlockDate}
                  onChange={(e) => setUnlockDate(e.target.value)}
                  min={getTomorrowDate()}
                  className="bg-gray-800/50 border-cyan-400/30 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Unlock Time
                </label>
                <Input
                  type="time"
                  value={unlockTime}
                  onChange={(e) => setUnlockTime(e.target.value)}
                  className="bg-gray-800/50 border-cyan-400/30 text-white"
                  required
                />
              </div>
            </div>
            <p className="text-sm text-blue-300">
              Choose when your time capsule should be unlocked (date and time)
            </p>

            <button
              type="submit"
              disabled={isCreating}
              className="w-full border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full text-lg transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
            >
              {isCreating ? 'Creating Your Capsule...' : '🚀 Create Time Capsule'}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
