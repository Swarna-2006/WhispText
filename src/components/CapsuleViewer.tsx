
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Search, Clock, Calendar, User, Sparkles } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface CapsuleViewerProps {
  onBack: () => void;
}

interface TimeCapsule {
  id: string;
  title: string;
  message: string;
  unlock_date: string;
  created_at: string;
  is_unlocked: boolean;
  capsule_id: string;
  opened_by_user_id: string | null;
}

export const CapsuleViewer: React.FC<CapsuleViewerProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [capsuleId, setCapsuleId] = useState('');
  const [capsule, setCapsule] = useState<TimeCapsule | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);

  const handleSearch = async () => {
    if (!capsuleId.trim()) {
      toast({
        title: "Missing Capsule ID",
        description: "Please enter a capsule ID to search.",
        variant: "destructive"
      });
      return;
    }

    setIsSearching(true);
    setSearchAttempted(true);
    try {
      console.log('Searching for capsule with ID:', capsuleId.trim());
      
      const { data, error } = await supabase
        .from('time_capsules')
        .select('*')
        .eq('capsule_id', capsuleId.trim())
        .single();

      if (error) {
        console.error('Supabase error:', error);
        if (error.code === 'PGRST116') {
          toast({
            title: "Capsule Not Found",
            description: "No time capsule found with this ID.",
            variant: "destructive"
          });
        } else {
          throw error;
        }
        setCapsule(null);
        return;
      }

      console.log('Found capsule:', data);
      const unlockDate = new Date(data.unlock_date);
      const now = new Date();

      if (unlockDate > now) {
        const timeRemaining = unlockDate.getTime() - now.getTime();
        const daysRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60 * 24));
        
        toast({
          title: "Capsule Still Locked",
          description: `This capsule will unlock in ${daysRemaining} day(s) on ${unlockDate.toLocaleDateString()}.`,
          variant: "destructive"
        });
        setCapsule(null);
        return;
      }

      // If user is logged in and hasn't opened this capsule before, mark it as opened
      if (user && data.opened_by_user_id !== user.id) {
        console.log('Marking capsule as opened by user:', user.id);
        
        const { error: updateError } = await supabase
          .from('time_capsules')
          .update({ 
            is_unlocked: true,
            opened_by_user_id: user.id 
          })
          .eq('id', data.id);

        if (updateError) {
          console.error('Error updating capsule:', updateError);
        } else {
          console.log('Successfully marked capsule as opened by user');
          // Update the local data to reflect the change
          data.is_unlocked = true;
          data.opened_by_user_id = user.id;
        }
      }

      setCapsule(data);
      toast({
        title: "Capsule Unlocked! 🎉",
        description: "Your message from the past has been revealed.",
      });
    } catch (error) {
      console.error('Error searching for capsule:', error);
      toast({
        title: "Error",
        description: "Failed to search for the time capsule. Please try again.",
        variant: "destructive"
      });
      setCapsule(null);
    } finally {
      setIsSearching(false);
    }
  };

  const resetSearch = () => {
    setCapsule(null);
    setCapsuleId('');
    setSearchAttempted(false);
  };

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

      {!capsule ? (
        <Card className="bg-gray-900/80 border-cyan-500/30 backdrop-blur-sm hover:border-cyan-400/50 transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-3xl text-center text-cyan-300 flex items-center justify-center">
              <Search className="mr-3 h-8 w-8 animate-pulse" />
              Unlock Time Capsule
            </CardTitle>
            <p className="text-center text-blue-100 mt-2">
              Enter a capsule ID to unlock memories from the past
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-2">
                Capsule ID
              </label>
              <Input
                value={capsuleId}
                onChange={(e) => setCapsuleId(e.target.value)}
                placeholder="Enter capsule ID (e.g., ABC123XY)"
                className="bg-gray-800/50 border-cyan-400/30 text-white placeholder-gray-400 text-center text-lg font-mono"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="w-full border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full text-lg transition-all duration-300 transform hover:scale-105 backdrop-blur-sm disabled:opacity-50 disabled:transform-none"
            >
              {isSearching ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-300"></div>
                  <span>Searching through time...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Search className="h-5 w-5" />
                  <span>🔍 Search Capsule</span>
                </div>
              )}
            </button>

            {searchAttempted && !capsule && !isSearching && (
              <div className="text-center p-6 bg-red-900/30 rounded-lg border border-red-400/30">
                <div className="text-4xl mb-2">🔒</div>
                <p className="text-red-300 mb-2">Capsule not found or still locked</p>
                <p className="text-red-200 text-sm">
                  Double-check the ID or wait for the unlock date
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="bg-gray-900/80 border-green-500/50 backdrop-blur-sm hover:border-green-400/70 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-2xl text-green-300 flex items-center justify-center">
                <Sparkles className="mr-3 h-6 w-6 animate-pulse" />
                {capsule.title}
                <Sparkles className="ml-3 h-6 w-6 animate-pulse" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2 p-3 bg-blue-900/30 rounded-lg">
                  <Calendar className="h-4 w-4 text-blue-300" />
                  <div>
                    <span className="text-blue-200">Created:</span>
                    <p className="text-white font-medium">{new Date(capsule.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-green-900/30 rounded-lg">
                  <Clock className="h-4 w-4 text-green-300" />
                  <div>
                    <span className="text-green-200">Unlocked:</span>
                    <p className="text-white font-medium">{new Date(capsule.unlock_date).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-900/40 to-cyan-900/40 p-6 rounded-lg border border-green-400/30 animate-fade-in backdrop-blur-sm">
                <h3 className="text-green-300 font-semibold mb-4 flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  Message from the Past:
                </h3>
                <div className="relative">
                  <p className="text-white whitespace-pre-wrap leading-relaxed text-lg">
                    {capsule.message}
                  </p>
                  <div className="absolute -top-2 -left-2 text-6xl opacity-20">❝</div>
                  <div className="absolute -bottom-2 -right-2 text-6xl opacity-20">❞</div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={resetSearch}
                  className="flex-1 border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
                >
                  🔍 Search Another
                </button>
                <button
                  onClick={onBack}
                  className="flex-1 border-2 border-purple-300 hover:border-cyan-300 text-purple-300 hover:text-cyan-300 hover:bg-purple-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
                >
                  🏠 Back to Home
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
