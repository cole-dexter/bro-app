'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProfileImage from '../components/profile-image';

type Relationship = 'friend' | 'incoming_pending' | 'outgoing_pending' | 'none';
type BookTab = 'discover' | 'all' | 'friends' | 'pending';

interface BroBookPerson {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  profileImageUrl: string;
  relationship: Relationship;
  requestId: string | null;
}

interface SearchFriendsFormProps {
  currentUserId: string;
  currentUsername?: string;
}

export default function SearchFriendsForm({
  currentUserId,
  currentUsername,
}: SearchFriendsFormProps) {
  const [people, setPeople] = useState<BroBookPerson[]>([]);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState<BookTab>('discover');
  const [isLoading, setIsLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const [justSentBroId, setJustSentBroId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const fetchBroBook = useCallback(async (search: string) => {
    try {
      const url = search
        ? `/api/bro-book?q=${encodeURIComponent(search)}`
        : '/api/bro-book';
      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setPeople(data.people || []);
      } else {
        setMessage(data.error || 'Failed to load Bro Book.');
        setMessageType('error');
      }
    } catch {
      setMessage('Could not load Bro Book. Please try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBroBook(debouncedQuery);
  }, [debouncedQuery, fetchBroBook]);

  const showToast = (text: string, type: 'success' | 'error') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage((curr) => (curr === text ? '' : curr));
    }, 3200);
  };

  const handleCopyInviteLink = async () => {
    if (!currentUsername) return;
    const url = `${window.location.origin}/profile/${currentUsername}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('Copy failed — share /profile/' + currentUsername, 'error');
    }
  };

  const handleFriendAction = async (
    person: BroBookPerson,
    action: 'send' | 'accept' | 'decline' | 'cancel' | 'unfriend'
  ) => {
    setActingId(person.id);
    setConfirmRemoveId(null);

    const targetId =
      action === 'accept' || action === 'decline' || action === 'cancel'
        ? person.requestId
        : person.id;

    try {
      const response = await fetch('/api/friend-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, toUserId: targetId }),
      });

      const data = await response.json();

      if (response.ok) {
        const handle = `@${person.username}`;
        const labels: Record<typeof action, string> = {
          send: `Friend request sent to ${handle}`,
          accept: `You and ${handle} are now Bros`,
          decline: `Declined request from ${handle}`,
          cancel: `Canceled request to ${handle}`,
          unfriend: `Removed ${handle} from your Bros`,
        };
        showToast(labels[action], 'success');
        await fetchBroBook(debouncedQuery);
      } else {
        showToast(data.error || 'Action failed. Please try again.', 'error');
      }
    } catch {
      showToast('An error occurred. Please try again.', 'error');
    } finally {
      setActingId(null);
    }
  };

  const handleQuickBro = async (person: BroBookPerson) => {
    setActingId(person.id);

    try {
      const response = await fetch('/api/send-bro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toUserId: person.id }),
      });

      const data = await response.json();

      if (response.ok) {
        setJustSentBroId(person.id);
        showToast(`Bro sent to @${person.username}`, 'success');
        setTimeout(() => {
          setJustSentBroId((curr) => (curr === person.id ? null : curr));
        }, 900);
      } else {
        showToast(data.error || 'Failed to send Bro.', 'error');
      }
    } catch {
      showToast('An error occurred while sending Bro.', 'error');
    } finally {
      setActingId(null);
    }
  };

  const discoverCount = people.filter((p) => p.relationship === 'none').length;
  const friendsCount = people.filter((p) => p.relationship === 'friend').length;
  const pendingCount = people.filter(
    (p) =>
      p.relationship === 'incoming_pending' ||
      p.relationship === 'outgoing_pending'
  ).length;

  const visiblePeople = people.filter((person) => {
    if (debouncedQuery) return true; // When actively searching, show all matches regardless of tab
    if (activeTab === 'discover') return person.relationship === 'none';
    if (activeTab === 'friends') return person.relationship === 'friend';
    if (activeTab === 'pending') {
      return (
        person.relationship === 'incoming_pending' ||
        person.relationship === 'outgoing_pending'
      );
    }
    return true;
  });

  return (
    <div className="space-y-5 fade-up">
      <p className="sr-only">Bro Book for user {currentUserId}</p>

      {/* Search + Invite bar */}
      <div className="surface rounded-[1.5rem] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              id="bro-book-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, @handle, or bio..."
              className="field-input pl-11 pr-10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            )}
          </div>

          {currentUsername && (
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="btn-secondary min-h-[46px] shrink-0 rounded-2xl px-4 text-sm"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              {copiedLink ? 'Link copied!' : 'Share my link'}
            </button>
          )}
        </div>

        {/* Category tabs */}
        {!debouncedQuery && (
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'discover', label: 'Discover', count: discoverCount },
                { id: 'all', label: 'Everyone', count: people.length },
                { id: 'friends', label: 'My Bros', count: friendsCount },
                { id: 'pending', label: 'Pending', count: pendingCount },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                      : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'bg-[var(--paper-subtle)] text-[var(--ink-soft)]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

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

      {/* Directory Grid */}
      {isLoading ? (
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="skeleton h-32 w-full rounded-2xl" />
          <div className="skeleton h-32 w-full rounded-2xl" />
          <div className="skeleton h-32 w-full rounded-2xl" />
          <div className="skeleton h-32 w-full rounded-2xl" />
        </div>
      ) : visiblePeople.length > 0 ? (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {visiblePeople.map((person) => {
            const isBusy = actingId === person.id;
            const isPopping = justSentBroId === person.id;
            const isConfirming = confirmRemoveId === person.id;

            return (
              <div
                key={person.id}
                className={`surface flex flex-col justify-between gap-4 rounded-2xl p-4 transition-all sm:p-5 ${
                  isPopping ? 'bro-sent bg-[var(--accent-soft)]/35' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <ProfileImage
                    src={person.profileImageUrl}
                    alt={person.username || 'User'}
                    size="lg"
                    fallbackText={person.displayName || person.username}
                    username={person.username}
                    navigateToProfile={true}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/profile/${person.username}`}
                      className="block truncate font-bold text-[var(--ink)] underline-offset-2 hover:underline"
                    >
                      {person.displayName || person.username}
                    </Link>
                    <p className="truncate text-xs font-medium text-[var(--ink-soft)]">
                      @{person.username}
                    </p>
                    {person.bio && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-soft)]">
                        {person.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mist)]/70 pt-3">
                  {person.relationship === 'friend' ? (
                    isConfirming ? (
                      <div className="flex w-full items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleFriendAction(person, 'unfriend')}
                          disabled={isBusy}
                          className="btn-danger min-h-[40px] flex-1 text-xs"
                        >
                          Confirm remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="btn-ghost min-h-[40px] px-3 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="relative">
                          {isPopping && (
                            <span
                              aria-hidden
                              className="sparkle-pop pointer-events-none absolute -top-5 left-2 text-xs font-bold text-[var(--accent-strong)]"
                            >
                              +1 Bro
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleQuickBro(person)}
                            disabled={isBusy}
                            className="btn-accent min-h-[40px] rounded-xl px-5 py-1.5 text-sm"
                          >
                            {isBusy ? 'Sending...' : isPopping ? 'Sent!' : 'Bro'}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(person.id)}
                          disabled={isBusy}
                          className="btn-ghost min-h-[40px] px-3 text-xs"
                        >
                          Remove
                        </button>
                      </>
                    )
                  ) : person.relationship === 'incoming_pending' ? (
                    <div className="flex w-full items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleFriendAction(person, 'accept')}
                        disabled={isBusy}
                        className="btn-primary min-h-[40px] flex-1 rounded-xl py-1.5 text-sm"
                      >
                        {isBusy ? 'Working...' : 'Accept'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFriendAction(person, 'decline')}
                        disabled={isBusy}
                        className="btn-ghost min-h-[40px] px-3 text-xs"
                      >
                        Decline
                      </button>
                    </div>
                  ) : person.relationship === 'outgoing_pending' ? (
                    <>
                      <span className="chip bg-[var(--accent-soft)] text-[var(--ink)]">
                        Request sent
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFriendAction(person, 'cancel')}
                        disabled={isBusy}
                        className="btn-ghost min-h-[40px] px-3 text-xs"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleFriendAction(person, 'send')}
                      disabled={isBusy}
                      className="btn-primary min-h-[40px] w-full rounded-xl py-2 text-sm"
                    >
                      {isBusy ? 'Sending...' : 'Add Bro'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="surface rounded-[1.5rem] px-6 py-12 text-center">
          <h3 className="text-lg font-bold text-[var(--ink)]">
            {debouncedQuery
              ? `No one matches "${debouncedQuery}"`
              : activeTab === 'discover'
                ? "You've met everyone here!"
                : activeTab === 'friends'
                  ? 'No Bros yet'
                  : activeTab === 'pending'
                    ? 'No pending requests'
                    : 'No verified users yet'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[var(--ink-soft)]">
            {debouncedQuery
              ? 'Try another name or handle, or share your Bro link to invite friends.'
              : activeTab === 'discover'
                ? 'Share your profile link to bring more friends onto Bro.'
                : 'Switch to Discover to find people on Bro.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {debouncedQuery ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-secondary text-sm"
              >
                Clear search
              </button>
            ) : activeTab !== 'discover' ? (
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="btn-primary text-sm"
              >
                Browse Discover
              </button>
            ) : currentUsername ? (
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="btn-accent text-sm"
              >
                {copiedLink ? 'Link copied!' : 'Copy my Bro link'}
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
