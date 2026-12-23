'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';
import ImageUpload from '../components/image-upload';
import GlassSurface from '../components/glass-surface';
import ScenePicker from '../components/scene-picker';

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
      const data = await response.json<{ profile: Profile; error?: string }>();

      if (response.ok) {
        setProfile(data.profile);
        setBio(data.profile.bio || '');
        setDisplayName(data.profile.displayName || '');
      } else {
        setMessage(data.error || 'Failed to load profile. Please try again.');
        setMessageType('error');
      }
    } catch {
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateProfile',
          data: { bio, displayName },
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Profile updated.');
        setMessageType('success');
        setProfile((prev) => (prev ? { ...prev, bio, displayName } : prev));
      } else {
        setMessage(data.error || 'Failed to update profile.');
        setMessageType('error');
      }
    } catch {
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'changeUsername',
          data: { newUsername: newUsername.trim() },
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Username updated.');
        setMessageType('success');
        setShowUsernameForm(false);
        setNewUsername('');
        await fetchProfile();
      } else {
        setMessage(data.error || 'Failed to change username.');
        setMessageType('error');
      }
    } catch {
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'changeEmail',
          data: { newEmail: newEmail.trim() },
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Email updated. Please verify your new email address.');
        setMessageType('success');
        setShowEmailForm(false);
        setNewEmail('');
        await fetchProfile();
      } else {
        setMessage(data.error || 'Failed to change email.');
        setMessageType('error');
      }
    } catch {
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updateProfileImage',
          data: { profileImageUrl: newProfileImageUrl.trim() },
        }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Profile photo updated.');
        setMessageType('success');
        setShowImageForm(false);
        setNewProfileImageUrl('');
        setTimeout(() => window.location.reload(), 800);
      } else {
        setMessage(data.error || 'Failed to update profile photo.');
        setMessageType('error');
      }
    } catch {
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

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Profile photo uploaded.');
        setMessageType('success');
        setShowImageForm(false);
        setTimeout(() => window.location.reload(), 800);
      } else {
        setMessage(data.error || 'Failed to upload profile photo.');
        setMessageType('error');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
      setMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="surface rounded-[1.5rem] p-6 space-y-4">
          <div className="skeleton mx-auto h-20 w-20 rounded-full" />
          <div className="skeleton mx-auto h-6 w-40" />
        </div>
        <div className="surface rounded-[1.5rem] p-6 space-y-4">
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="surface rounded-[1.5rem] p-10 text-center">
        <p className="font-semibold text-[var(--ink)]">
          Unable to load your profile.
        </p>
        <button
          type="button"
          onClick={() => fetchProfile()}
          className="btn-primary mt-4 text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-up-delay">
      <p className="sr-only">Profile for user {currentUserId}</p>

      {message && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-center text-sm font-semibold ${
            messageType === 'success'
              ? 'bg-[var(--success-soft)] text-[var(--success)]'
              : 'bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {message}
        </div>
      )}

      {/* Identity card */}
      <GlassSurface variant="panel" contentClassName="p-5 sm:p-7">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 max-w-full flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <ProfileImage
              src={profile.profileImageUrl}
              alt={profile.username || profile.email}
              size="xl"
              fallbackText={profile.username || profile.email}
            />
            <div className="min-w-0 max-w-full">
              <h2 className="text-xl font-bold text-[var(--ink)]">
                {profile.displayName || profile.username || profile.email}
              </h2>
              <p className="text-sm text-[var(--ink-soft)]">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-1.5 max-w-md text-sm text-[var(--ink-soft)]">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:shrink-0 sm:flex-col">
            <button
              type="button"
              onClick={() => setShowImageForm((v) => !v)}
              className="btn-secondary min-h-[44px] rounded-xl px-4 py-2 text-sm"
            >
              {showImageForm ? 'Close photo' : 'Change photo'}
            </button>
            {profile.username && (
              <Link
                href={`/profile/${profile.username}`}
                className="btn-ghost min-h-[44px] px-3.5 py-2 text-sm"
              >
                View public
              </Link>
            )}
          </div>
        </div>

        {showImageForm && (
          <div className="mt-6 border-t border-[var(--mist)] pt-6">
            <div className="mb-5 flex gap-1 rounded-xl bg-[var(--paper-subtle)] p-1">
              <button
                type="button"
                onClick={() => setImageUploadMethod('file')}
                className={`min-h-[40px] flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  imageUploadMethod === 'file'
                    ? 'bg-[var(--paper-strong)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                Upload file
              </button>
              <button
                type="button"
                onClick={() => setImageUploadMethod('url')}
                className={`min-h-[40px] flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  imageUploadMethod === 'url'
                    ? 'bg-[var(--paper-strong)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                Image URL
              </button>
            </div>

            {imageUploadMethod === 'file' ? (
              <ImageUpload
                onUpload={handleFileUpload}
                currentImageUrl={profile.profileImageUrl}
                size="md"
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-image-url"
                    className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
                  >
                    Image URL
                  </label>
                  <input
                    id="profile-image-url"
                    type="url"
                    value={newProfileImageUrl}
                    onChange={(e) => setNewProfileImageUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="field-input"
                  />
                </div>

                {newProfileImageUrl && (
                  <div className="flex items-center gap-3">
                    <ProfileImage
                      src={newProfileImageUrl}
                      alt="Preview"
                      size="lg"
                      fallbackText="Preview"
                    />
                    <span className="text-xs text-[var(--ink-soft)]">Live preview</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleUpdateProfileImage}
                    disabled={isSaving || !newProfileImageUrl.trim()}
                    className="btn-primary min-h-[44px] rounded-xl px-5 py-2.5 text-sm"
                  >
                    {isSaving ? 'Saving...' : 'Save photo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowImageForm(false);
                      setNewProfileImageUrl('');
                    }}
                    className="btn-ghost min-h-[44px] text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </GlassSurface>

      {/* Preferences */}
      <GlassSurface variant="panel" contentClassName="p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink)]">Preferences</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Customize your color mode and animated scenic background.
        </p>

        <div className="mt-5">
          <ScenePicker />
        </div>
      </GlassSurface>

      {/* Public details */}
      <GlassSurface variant="panel" contentClassName="p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink)]">Public details</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Shown on your profile page and friend lists.
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="display-name"
              className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
            >
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How should friends see you?"
              className="field-input"
              maxLength={64}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="bio" className="text-sm font-semibold text-[var(--ink)]">
                Bio
              </label>
              <span className="text-xs text-[var(--ink-muted)]">{bio.length}/500</span>
            </div>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short line about yourself..."
              rows={3}
              className="field-input resize-none"
              maxLength={500}
            />
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleUpdateProfile}
              disabled={isSaving}
              className="btn-primary min-h-[44px] w-full sm:w-auto"
            >
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      </GlassSurface>

      {/* Account & security */}
      <GlassSurface variant="panel" contentClassName="p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink)]">Account</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Manage your handle and email verification.
        </p>

        <div className="mt-5 space-y-5">
          {/* Username */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
              Username
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                type="text"
                value={profile.username || 'No username'}
                disabled
                className="field-input flex-1"
              />
              <button
                type="button"
                onClick={() => setShowUsernameForm((v) => !v)}
                className="btn-secondary min-h-[44px] shrink-0 rounded-xl px-4 py-2.5 text-sm"
              >
                {showUsernameForm ? 'Close' : 'Change'}
              </button>
            </div>

            {showUsernameForm && (
              <div className="glass-row mt-3 rounded-2xl p-4">
                <label
                  htmlFor="new-username"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink-soft)]"
                >
                  New username (3–32 characters)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="new-username"
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="new_handle"
                    className="field-input flex-1 py-2.5"
                    minLength={3}
                    maxLength={32}
                  />
                  <button
                    type="button"
                    onClick={handleChangeUsername}
                    disabled={isSaving || !newUsername.trim()}
                    className="btn-primary min-h-[44px] rounded-xl px-5 py-2.5 text-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-semibold text-[var(--ink)]">Email</label>
              <span
                className={`chip ${
                  profile.emailVerified
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'bg-[var(--accent-soft)] text-[var(--ink)]'
                }`}
              >
                {profile.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                type="email"
                value={profile.email}
                disabled
                className="field-input flex-1"
              />
              <button
                type="button"
                onClick={() => setShowEmailForm((v) => !v)}
                className="btn-secondary min-h-[44px] shrink-0 rounded-xl px-4 py-2.5 text-sm"
              >
                {showEmailForm ? 'Close' : 'Change'}
              </button>
            </div>

            {showEmailForm && (
              <div className="glass-row mt-3 rounded-2xl p-4">
                <label
                  htmlFor="new-email"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink-soft)]"
                >
                  New email address
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="new-email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field-input flex-1 py-2.5"
                  />
                  <button
                    type="button"
                    onClick={handleChangeEmail}
                    disabled={isSaving || !newEmail.trim()}
                    className="btn-primary min-h-[44px] rounded-xl px-5 py-2.5 text-sm"
                  >
                    Save
                  </button>
                </div>
                <p className="mt-2 text-xs text-[var(--ink-soft)]">
                  Changing your email requires re-verifying the new address.
                </p>
              </div>
            )}

            {!profile.emailVerified && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--ink)]">
                <span>Your email is not verified yet.</span>
                <Link
                  href={`/verify-email?email=${encodeURIComponent(profile.email)}`}
                  className="shrink-0 font-bold underline"
                >
                  Verify now
                </Link>
              </div>
            )}
          </div>
        </div>
      </GlassSurface>
    </div>
  );
}
