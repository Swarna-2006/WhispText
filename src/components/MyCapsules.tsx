
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Copy, Calendar, Clock, Sparkles, Eye } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface MyCapsulesdProps {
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

export const MyCapsules: React.FC<MyCapsulesdProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [capsules, setCapsules] = useState<TimeCapsule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredCapsule, setHoveredCapsule] = useState<string | null>(null);
  const [expandedCapsule, setExpandedCapsule] = useState<string | null>(null);

  useEffect(() => {
    fetchMyCapsules();
  }, [user]);

  const fetchMyCapsules = async () => {
    if (!user) return;

    try {
      console.log('Fetching opened capsules for user:', user.id);
      
      // Fetch capsules that are opened by the current user
      const { data, error } = await supabase
        .from('time_capsules')
        .select('*')
        .eq('opened_by_user_id', user.id)
        .eq('is_unlocked', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Fetched opened capsules:', data);
      setCapsules(data || []);
    } catch (error) {
      console.error('Error fetching capsules:', error);
      toast({
        title: "Error",
        description: "Failed to load your opened capsules.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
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

  const toggleExpanded = (capsuleId: string) => {
    setExpandedCapsule(expandedCapsule === capsuleId ? null : capsuleId);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center">
          <div className="floating-capsule mx-auto w-16 h-16 bg-gradient-to-br from-cyan-300 to-purple-400 rounded-full opacity-80 shadow-2xl time-glow mb-4"></div>
          <div className="text-cyan-300 text-lg">Loading your temporal memories...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-2 px-4 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </button>
      </div>

      <Card className="bg-gray-900/80 border-cyan-500/30 backdrop-blur-sm mb-6 hover:border-cyan-400/50 transition-all duration-300">
        <CardHeader>
          <CardTitle className="text-3xl text-center text-cyan-300 flex items-center justify-center">
            <Sparkles className="mr-3 h-8 w-8 animate-pulse" />
            My Temporal Journey
            <Sparkles className="ml-3 h-8 w-8 animate-pulse" />
          </CardTitle>
          <p className="text-center text-blue-100 mt-2">
            Capsules you've unlocked from your adventures through time
          </p>
        </CardHeader>
      </Card>

      {capsules.length === 0 ? (
        <Card className="bg-gray-900/80 border-cyan-500/30 backdrop-blur-sm hover:border-cyan-400/50 transition-all duration-300">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4 animate-pulse">🕰️</div>
            <h3 className="text-xl text-cyan-300 mb-2">No Temporal Memories Yet</h3>
            <p className="text-blue-100 mb-4">
              You haven't unlocked any time capsules yet. Find capsules with their IDs to unlock them and start your journey through time!
            </p>
            <div className="floating-capsule mx-auto w-16 h-16 bg-gradient-to-br from-cyan-300 to-purple-400 rounded-full opacity-60 shadow-xl time-glow mb-4"></div>
            <button
              onClick={onBack}
              className="border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
            >
              Begin Your Journey
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          <div className="text-center mb-4">
            <p className="text-cyan-300 text-lg">
              ✨ {capsules.length} temporal memor{capsules.length === 1 ? 'y' : 'ies'} unlocked ✨
            </p>
          </div>
          
          {capsules.map((capsule, index) => {
            const unlockDate = new Date(capsule.unlock_date);
            const createdDate = new Date(capsule.created_at);
            const isExpanded = expandedCapsule === capsule.id;
            const isHovered = hoveredCapsule === capsule.id;

            return (
              <Card
                key={capsule.id}
                className={`bg-gray-900/80 border-green-400/50 backdrop-blur-sm transition-all duration-500 transform hover:scale-[1.02] ${
                  isHovered ? 'border-cyan-400/70 shadow-2xl shadow-cyan-400/20' : ''
                }`}
                onMouseEnter={() => setHoveredCapsule(capsule.id)}
                onMouseLeave={() => setHoveredCapsule(null)}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-cyan-300 flex items-center">
                      <div className={`mr-3 p-2 rounded-full bg-green-400/20 transition-all duration-300 ${isHovered ? 'animate-pulse' : ''}`}>
                        🔓
                      </div>
                      {capsule.title}
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <code className="bg-gray-800 text-yellow-300 px-2 py-1 rounded text-sm hover:bg-gray-700 transition-colors">
                        {capsule.capsule_id}
                      </code>
                      <Button
                        onClick={() => copyToClipboard(capsule.capsule_id)}
                        variant="ghost"
                        size="sm"
                        className="text-blue-300 hover:text-blue-200 hover:bg-blue-300/10 transition-all duration-200"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2 p-2 bg-blue-900/30 rounded-lg">
                        <Calendar className="h-4 w-4 text-blue-300" />
                        <div>
                          <span className="text-blue-200">Created:</span>
                          <p className="text-white font-medium">{createdDate.toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 p-2 bg-green-900/30 rounded-lg">
                        <Clock className="h-4 w-4 text-green-300" />
                        <div>
                          <span className="text-green-200">Unlocked:</span>
                          <p className="text-white font-medium">{unlockDate.toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleExpanded(capsule.id)}
                      className="w-full flex items-center justify-center space-x-2 border-2 border-cyan-300/50 hover:border-cyan-300 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-medium py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
                    >
                      <Eye className="h-4 w-4" />
                      <span>{isExpanded ? 'Hide Message' : 'Read Memory'}</span>
                    </button>

                    {isExpanded && (
                      <div className="bg-gradient-to-br from-green-900/40 to-cyan-900/40 p-6 rounded-lg border border-green-400/30 animate-fade-in backdrop-blur-sm">
                        <h4 className="text-green-300 font-semibold mb-3 flex items-center">
                          <Sparkles className="mr-2 h-4 w-4" />
                          Your Message from the Past:
                        </h4>
                        <div className="relative">
                          <p className="text-white whitespace-pre-wrap leading-relaxed text-lg">
                            {capsule.message}
                          </p>
                          <div className="absolute -top-2 -left-2 text-6xl opacity-20">❝</div>
                          <div className="absolute -bottom-2 -right-2 text-6xl opacity-20">❞</div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
