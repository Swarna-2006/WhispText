
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Edit2, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

interface UserProfileProps {
  onBack: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ onBack }) => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setProfile(data);
        setUsername(data.username || '');
        setFullName(data.full_name || '');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          username,
          full_name: fullName,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
      
      setIsEditing(false);
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out.",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="text-center text-white">Loading profile...</div>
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
            <User className="mr-3 h-8 w-8" />
            My Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 time-glow">
              <span className="text-3xl">👤</span>
            </div>
            <p className="text-blue-100">Email: {user?.email}</p>
          </div>

          {!isEditing ? (
            <div className="space-y-4">
              <div className="bg-gray-800/50 p-4 rounded-lg border border-cyan-400/30">
                <h3 className="text-sm font-medium text-blue-100 mb-2">Full Name</h3>
                <p className="text-white">{profile?.full_name || 'Not set'}</p>
              </div>
              
              <div className="bg-gray-800/50 p-4 rounded-lg border border-cyan-400/30">
                <h3 className="text-sm font-medium text-blue-100 mb-2">Username</h3>
                <p className="text-white">{profile?.username || 'Not set'}</p>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="w-full flex items-center justify-center border-2 border-cyan-300 hover:border-cyan-200 text-cyan-300 hover:text-cyan-200 hover:bg-cyan-300/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
              >
                <Edit2 className="mr-2 h-4 w-4" />
                Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={updateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="bg-gray-800/50 border-cyan-400/30 text-white placeholder-gray-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-100 mb-2">
                  Username
                </label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  className="bg-gray-800/50 border-cyan-400/30 text-white placeholder-gray-400"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 border-2 border-green-400 hover:border-green-300 text-green-400 hover:text-green-300 hover:bg-green-400/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setUsername(profile?.username || '');
                    setFullName(profile?.full_name || '');
                  }}
                  className="flex-1 border-2 border-gray-400 hover:border-gray-300 text-gray-400 hover:text-gray-300 hover:bg-gray-400/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-gray-700">
            <button
              onClick={handleSignOut}
              className="w-full border-2 border-red-400 hover:border-red-300 text-red-400 hover:text-red-300 hover:bg-red-400/10 font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 backdrop-blur-sm"
            >
              Sign Out
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
