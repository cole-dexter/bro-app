'use client';

import { useState, useEffect } from 'react';
import ProfileImage from '../components/profile-image';
import ImageUpload from '../components/image-upload';

interface Profile {
  id: string;
  username: string;
  email: string;
  emailVerified: boolean;
  bio: string;
  displayName: string;
  profileImageUrl: string;
}

interface ProfileFormProps {
  currentUserId: string;
}

export default function ProfileForm({ currentUserId }: ProfileFormProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  
  // Form states
  const [bio, setBio] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newProfileImageUrl, setNewProfileImageUrl] = useState('');
  const [showUsernameForm, setShowUsernameForm] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showImageForm, setShowImageForm] = useState(false);
  const [imageUploadMethod, setImageUploadMethod] = useState<'file' | 'url'>('file');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      const data = await response.json();

      if (response.ok) {
        setProfile(data.profile);
        setBio(data.profile.bio || '');
        setDisplayName(data.profile.displayName || '');
      } else {
        setMessage(data.error || 'Failed to load profile. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred while loading profile. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'updateProfile',
          data: { bio, displayName }
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Profile updated successfully!');
        setMessageType('success');
        setShowUsernameForm(false);
        setShowEmailForm(false);
        setShowImageForm(false);
      } else {
        setMessage(data.error || 'Failed to update profile. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeUsername = async () => {
    if (!newUsername.trim()) return;

    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'changeUsername',
          data: { newUsername: newUsername.trim() }
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Username changed successfully!');
        setMessageType('success');
        setShowUsernameForm(false);
        setNewUsername('');
        // Refresh profile to show new username
        setTimeout(() => fetchProfile(), 1000);
      } else {
        setMessage(data.error || 'Failed to change username. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangeEmail = async () => {
    if (!newEmail.trim()) return;

    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'changeEmail',
          data: { newEmail: newEmail.trim() }
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Email changed successfully! Please verify your new email address.');
        setMessageType('success');
        setShowImageForm(false);
        setNewEmail('');
        // Refresh profile to show new email
        setTimeout(() => fetchProfile(), 1000);
      } else {
        setMessage(data.error || 'Failed to change email. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProfileImage = async () => {
    if (!newProfileImageUrl.trim()) return;

    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'updateProfileImage', data: { profileImageUrl: newProfileImageUrl.trim() } }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Profile image updated successfully!');
        setMessageType('success');
        setShowImageForm(false);
        setNewProfileImageUrl('');
        
        // Force a page refresh to update all profile images across the site
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setMessage(data.error || 'Failed to update profile image. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsSaving(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload-profile-image-file', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Profile image uploaded successfully!');
        setMessageType('success');
        setShowImageForm(false);
        
        // Force a page refresh to update all profile images across the site
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setMessage(data.error || 'Failed to upload profile image. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-blue-600 text-2xl">⏳</span>
        </div>
        <p className="text-gray-600">Loading your profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-red-600 text-2xl">❌</span>
        </div>
        <p className="text-gray-600">Failed to load profile. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-2xl text-center ${
          messageType === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          {message}
        </div>
      )}

      {/* Profile Header with Image */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 text-center">
        <div className="flex justify-center mb-6">
          <ProfileImage
            src={profile.profileImageUrl}
            alt={profile.username || profile.email}
            size="xl"
            fallbackText={profile.username || profile.email}
          />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          {profile.displayName || profile.username || profile.email}
        </h2>
        {profile.bio && (
          <p className="text-gray-600 mb-4">{profile.bio}</p>
        )}
        <button
          onClick={() => setShowImageForm(!showImageForm)}
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
        >
          Change Profile Image
        </button>
      </div>

      {/* Profile Image Change Form */}
      {showImageForm && (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Update Profile Image</h3>
          
          {/* Upload Method Tabs */}
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setImageUploadMethod('file')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                imageUploadMethod === 'file'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📁 Upload File
            </button>
            <button
              onClick={() => setImageUploadMethod('url')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                imageUploadMethod === 'url'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🔗 Image URL
            </button>
          </div>

          {imageUploadMethod === 'file' ? (
            /* File Upload Section */
            <ImageUpload
              onUpload={handleFileUpload}
              currentImageUrl={profile.profileImageUrl}
              size="lg"
            />
          ) : (
            /* URL Input Section */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
                <input
                  type="url"
                  value={newProfileImageUrl}
                  onChange={(e) => setNewProfileImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter a direct link to your image (JPG, PNG, GIF, WebP supported)
                </p>
              </div>
              
              {newProfileImageUrl && (
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                  <div className="flex justify-center">
                    <ProfileImage
                      src={newProfileImageUrl}
                      alt="Preview"
                      size="lg"
                      fallbackText="Preview"
                    />
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={handleUpdateProfileImage}
                  disabled={isSaving || !newProfileImageUrl.trim()}
                  className="px-4 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save Image'}
                </button>
                <button
                  onClick={() => {
                    setShowImageForm(false);
                    setNewProfileImageUrl('');
                  }}
                  className="px-4 py-2 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Profile Information */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Profile Information</h2>
        
        <div className="space-y-6">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={profile.username || 'No username'}
                disabled
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl bg-gray-50 text-gray-500"
              />
              <button
                onClick={() => setShowUsernameForm(!showUsernameForm)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
              >
                Change
              </button>
            </div>
          </div>

          {/* Username Change Form */}
          {showUsernameForm && (
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">New Username</label>
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Enter new username..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  minLength={3}
                  maxLength={32}
                />
                <button
                  onClick={handleChangeUsername}
                  disabled={isSaving || !newUsername.trim()}
                  className="px-4 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => {
                    setShowUsernameForm(false);
                    setNewUsername('');
                  }}
                  className="px-4 py-2 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="flex items-center space-x-3">
              <input
                type="email"
                value={profile.email}
                disabled
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl bg-gray-50 text-gray-500"
              />
              <span className={`px-2 py-1 text-xs rounded-full ${
                profile.emailVerified 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {profile.emailVerified ? '✓ Verified' : '⚠ Unverified'}
              </span>
              <button
                onClick={() => setShowEmailForm(!showEmailForm)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
              >
                Change
              </button>
            </div>
          </div>

          {/* Email Change Form */}
          {showEmailForm && (
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">New Email</label>
              <div className="flex space-x-3">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Enter new email..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={handleChangeEmail}
                  disabled={isSaving || !newEmail.trim()}
                  className="px-4 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => {
                    setShowEmailForm(false);
                    setNewEmail('');
                  }}
                  className="px-4 py-2 bg-gray-600 text-white font-medium rounded-xl hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Note: Changing your email will require verification of the new address.
              </p>
            </div>
          )}

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter display name..."
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
              maxLength={64}
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">{bio.length}/500 characters</p>
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <button
              onClick={handleUpdateProfile}
              disabled={isSaving}
              className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* Account Security */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Account Security</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <h3 className="font-medium text-gray-900">Email Verification</h3>
              <p className="text-sm text-gray-600">
                {profile.emailVerified 
                  ? 'Your email is verified and secure' 
                  : 'Please verify your email address to secure your account'
                }
              </p>
            </div>
            <span className={`px-3 py-1 text-sm rounded-full ${
              profile.emailVerified 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {profile.emailVerified ? 'Verified' : 'Unverified'}
            </span>
          </div>

          {!profile.emailVerified && (
            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
              <p className="text-sm text-yellow-800">
                <strong>Action Required:</strong> Please check your email and click the verification link to secure your account.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
